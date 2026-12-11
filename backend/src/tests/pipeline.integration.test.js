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