const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const { runCollectors } = require('../collectors/index');
const { runNormalizer } = require('../normalizer/index');
const { deduplicateJobs } = require('../dedup/index');
const { filterJobs } = require('../filters/index');
const { scoreJob } = require('../ranking/index');

jest.mock('axios');

const prisma = new PrismaClient();

// Increase timeout for DB connection/setup
jest.setTimeout(30000);

describe('Full Pipeline Integration Test', () => {
  let mockUser;
  let sourceA;
  let sourceB;

  beforeAll(async () => {
    // 1. Wipe relevant tables
    await prisma.userJobStatus.deleteMany({});
    await prisma.digestRun.deleteMany({});
    await prisma.job.deleteMany({});
    await prisma.rawJob.deleteMany({});
    await prisma.source.deleteMany({});
    await prisma.userProfile.deleteMany({});

    // 2. Seed Mock User
    mockUser = await prisma.userProfile.create({
      data: {
        role: 'Software Engineer',
        technologies: ['React', 'Node.js', 'Python'],
        location_pref: 'Remote',
        experience_level: 'Senior',
        keywords: ['startup'],
        email: 'test@example.com',
        notifications_enabled: true
      }
    });

    // 3. Seed Mock Sources
    sourceA = await prisma.source.create({
      data: {
        name: 'Test API A',
        type: 'api',
        url: 'http://test-api-a.com/jobs',
        config: {
          mapping: {
            title: 'job_title',
            company: 'company_name',
            description: 'desc',
            url: 'link',
            location: 'loc',
            date_posted: 'date'
          }
        },
        active: true
      }
    });

    sourceB = await prisma.source.create({
      data: {
        name: 'Test API B',
        type: 'api',
        url: 'http://test-api-b.com/jobs',
        config: {
          mapping: {
            title: 'title',
            company: 'company',
            description: 'description',
            url: 'url',
            location: 'location',
            date_posted: 'posted'
          }
        },
        active: true
      }
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should successfully run the entire pipeline with overlapping and malformed jobs', async () => {
    // Mock the external API responses
    
    // Source A returns:
    // 1. A valid job (React)
    // 2. A job that overlaps with Source B
    axios.get.mockImplementation((url) => {
      if (url === sourceA.url) {
        return Promise.resolve({
          data: [
            {
              job_title: 'Frontend React Developer',
              company_name: 'TechCorp',
              desc: 'Looking for a React developer',
              link: 'http://techcorp.com/jobs/1',
              loc: 'Remote'
            },
            {
              job_title: 'Senior Node Developer', // Overlap!
              company_name: 'BackendCo',
              desc: 'Node.js backend role',
              link: 'http://backendco.com/job',
              loc: 'Remote'
            }
          ]
        });
      } else if (url === sourceB.url) {
        return Promise.resolve({
          data: [
            {
              title: 'Senior Node Developer', // Overlap!
              company: 'BackendCo', // Exact same title and company
              description: 'Node.js backend role',
              url: 'http://backendco.com/job',
              location: 'Remote'
            },
            {
              // Malformed job (missing required title/company based on typical mapping)
              title: null,
              description: 'This should not crash the normalizer'
            }
          ]
        });
      }
      return Promise.reject(new Error('Not found'));
    });

    // Run Stage 1: Collect
    await runCollectors();

    // Assert RawJobs were created
    const rawJobs = await prisma.rawJob.findMany();
    // 4 payloads expected (2 from A, 2 from B)
    expect(rawJobs.length).toBe(4);

    // Run Stage 2: Normalize
    await runNormalizer();
    
    // Assert Jobs were created
    const initialJobs = await prisma.job.findMany();
    // The malformed job might be skipped or saved with empty strings, 
    // assuming it skips if critical fields are missing, let's see what happens.
    // At minimum, we should have the 3 valid job structures saved.
    
    // Run Stage 3: Deduplicate
    const dedupStart = Date.now();
    const allJobs = await prisma.job.findMany();
    const uniqueJobs = deduplicateJobs(allJobs);
    
    if (uniqueJobs.length < allJobs.length) {
      await prisma.$transaction(async (tx) => {
        const uniqueIds = uniqueJobs.map(j => j.id);
        const toDelete = allJobs.filter(j => !uniqueIds.includes(j.id));
        for (const dup of toDelete) {
          await tx.userJobStatus.deleteMany({ where: { job_id: dup.id } });
          await tx.job.delete({ where: { id: dup.id } });
        }
        for (const uJob of uniqueJobs) {
          await tx.job.update({
            where: { id: uJob.id },
            data: {
              url: uJob.url,
              technologies: uJob.technologies,
              source: uJob.source,
              description: uJob.description
            }
          });
        }
      });
    }

    const dedupedJobs = await prisma.job.findMany();
    
    // We expect the duplicate 'Senior Node Developer' at BackendCo to be merged.
    // So there should be NO duplicates.
    const titles = dedupedJobs.map(j => j.title);
    const uniqueTitles = new Set(titles);
    expect(titles.length).toBe(uniqueTitles.size); 
    
    // Verify malformed job handling
    const malformedExists = dedupedJobs.some(j => !j.title || !j.company);
    expect(malformedExists).toBe(false); // Normalizer should reject or we expect it to.

    // Run Stage 4 & 5: Filter and Rank
    const finalJobs = await prisma.job.findMany();
    let newMatchesCount = 0;
    
    const rules = {
      remote_only: true, // User pref is 'Remote'
      internship_only: false,
      required_technologies: [], // Empty so it doesn't strictly require 'React AND Node.js AND Python'
      max_days_since_posted: 30
    };

    const matchedJobs = filterJobs(finalJobs, rules);
    
    for (const job of matchedJobs) {
      const score = scoreJob(job, mockUser);
      if (score >= 0) {
        await prisma.userJobStatus.upsert({
          where: {
            user_id_job_id: { user_id: mockUser.id, job_id: job.id }
          },
          update: { match_score: score },
          create: {
            user_id: mockUser.id,
            job_id: job.id,
            status: 'new',
            stage: 'found',
            match_score: score
          }
        });
        newMatchesCount++;
      }
    }

    // Assert UserJobStatus
    const userStatuses = await prisma.userJobStatus.findMany({
      where: { user_id: mockUser.id },
      include: { job: true }
    });

    // Should have 2 matches (React Developer, Node Developer) 
    // Both fit Remote and the tech stack.
    expect(userStatuses.length).toBeGreaterThanOrEqual(2);
    
    // Verify duplicate job isn't inserted twice for the user
    const jobIds = userStatuses.map(us => us.job_id);
    const uniqueJobIds = new Set(jobIds);
    expect(jobIds.length).toBe(uniqueJobIds.size);
    
    // Verify match scores are reasonable
    for (const status of userStatuses) {
      expect(status.match_score).toBeGreaterThanOrEqual(0);
      expect(status.match_score).toBeLessThanOrEqual(100);
      // Remote job + Tech match should yield high score
      expect(status.match_score).toBeGreaterThan(20);
    }
  });
});
