const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { requireAuth, requireAdmin } = require('../auth/middleware');
const { runPipeline } = require('../scheduler/worker');

const router = express.Router();
const prisma = new PrismaClient();

// ==========================================
// BACKGROUND WORKER
// ==========================================

// In-memory lock and cooldown for user-triggered scans so scrapers aren't spammed
let isManualScanRunning = false;
let lastManualScanAt = 0;
const MANUAL_SCAN_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

// POST /worker/scan (Authenticated user-triggered scan with cooldown)
router.post('/worker/scan', requireAuth, (req, res) => {
  if (isManualScanRunning) {
    return res.status(202).json({
      status: 'running',
      message: 'A job scan is already in progress. Your dashboard will update shortly.'
    });
  }

  const elapsed = Date.now() - lastManualScanAt;
  if (lastManualScanAt > 0 && elapsed < MANUAL_SCAN_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((MANUAL_SCAN_COOLDOWN_MS - elapsed) / 1000);
    const mins = Math.ceil(retryAfterSeconds / 60);
    return res.status(429).json({
      error: `A scan ran recently. Please wait ~${mins} min before scanning again.`,
      retryAfterSeconds
    });
  }

  isManualScanRunning = true;
  res.status(202).json({
    status: 'started',
    message: 'Scan started! Searching sources for fresh opportunities...'
  });

  runPipeline()
    .catch(err => console.error('[Worker API] Manual Scan Error:', err))
    .finally(() => {
      isManualScanRunning = false;
      lastManualScanAt = Date.now();
    });
});

// POST /worker/run
// Triggered securely via cron-job.org or Vercel Cron
router.post('/worker/run', (req, res) => {
  const secret = req.headers['authorization'] || req.headers['x-cron-secret'];
  
  if (!secret || secret.replace('Bearer ', '') !== process.env.CRON_SECRET) {
    console.warn(`[Worker API] Unauthorized attempt to trigger pipeline.`);
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Respond immediately to prevent timeouts (202 Accepted).
  // Deliberately send an EMPTY body: cron-job.org aborts a job whose response
  // output exceeds 64 KB ("Failed (output too large)"). All pipeline logs go to
  // stdout (Render logs), never to the HTTP response.
  res.status(202).end();
  
  // Run pipeline asynchronously
  runPipeline().catch(err => console.error('[Worker API] Async Pipeline Error:', err));
});

// ==========================================
// JOBS
// ==========================================

// GET /jobs/summary
router.get('/jobs/summary', requireAuth, async (req, res) => {
  try {
    let counts = await prisma.userJobStatus.groupBy({
      by: ['status'],
      where: { user_id: req.user.id },
      _count: { status: true }
    });
    
    // If they have 0 jobs, it might be because the background cron hasn't run yet, 
    // or they bypassed profile setup. Let's force an instant match for them right now!
    if (counts.length === 0) {
      console.log(`[API] User ${req.user.id} has 0 jobs. Forcing instant match on dashboard load...`);
      const { matchUserWithExistingJobs } = require('../scheduler/matcher');
      await matchUserWithExistingJobs(req.user.id);
      
      // Re-fetch counts after instant match
      counts = await prisma.userJobStatus.groupBy({
        by: ['status'],
        where: { user_id: req.user.id },
        _count: { status: true }
      });
    }
    
    const summary = {
      new: 0,
      saved: 0,
      applied: 0,
      ignored: 0,
      expired: 0
    };
    
    counts.forEach(c => {
      if (summary[c.status] !== undefined) {
        summary[c.status] = c._count.status;
      }
    });
    
    res.json(summary);
  } catch (error) {
    console.error('[API] Error fetching job summary:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /jobs?status=new|saved|applied|ignored|expired
router.get('/jobs', requireAuth, async (req, res) => {
  try {
    const { status } = req.query;
    if (!status) {
      return res.status(400).json({ error: 'Status query parameter is required' });
    }

    let jobs = await prisma.userJobStatus.findMany({
      where: {
        user_id: req.user.id,
        status: status
      },
      include: {
        job: true
      },
      orderBy: {
        match_score: 'desc'
      }
    });

    if (jobs.length === 0 && status === 'new') {
      const { matchUserWithExistingJobs } = require('../scheduler/matcher');
      await matchUserWithExistingJobs(req.user.id);
      
      jobs = await prisma.userJobStatus.findMany({
        where: {
          user_id: req.user.id,
          status: status
        },
        include: {
          job: true
        },
        orderBy: {
          match_score: 'desc'
        }
      });
    }

    res.json(jobs);
  } catch (error) {
    console.error('[API] Error fetching jobs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /jobs/:id/status
router.patch('/jobs/:job_id/status', requireAuth, async (req, res) => {
  try {
    const { job_id } = req.params;
    const { status, stage } = req.body;

    if (!status && !stage) {
      return res.status(400).json({ error: 'Missing status or stage to update' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (stage) updateData.stage = stage;

    const updatedJob = await prisma.userJobStatus.update({
      where: {
        user_id_job_id: {
          user_id: req.user.id,
          job_id: job_id
        }
      },
      data: updateData
    });

    res.json(updatedJob);
  } catch (error) {
    console.error('[API] Error updating job status:', error);
    // Prisma throws P2025 if record not found
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Job status not found for this user' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// DIGESTS / NOTIFICATIONS
// ==========================================

// GET /digests
router.get('/digests', requireAuth, async (req, res) => {
  try {
    const digests = await prisma.digestRun.findMany({
      where: {
        user_id: req.user.id
      },
      orderBy: {
        sent_at: 'desc'
      }
    });

    // For each digest, fetch the jobs
    const digestsWithJobs = await Promise.all(digests.map(async (digest) => {
      const jobs = await prisma.job.findMany({
        where: {
          id: { in: digest.job_ids }
        }
      });
      
      // We also need the match score for these jobs to display accurately.
      // We can get this from UserJobStatus
      const userJobStatuses = await prisma.userJobStatus.findMany({
        where: {
          user_id: req.user.id,
          job_id: { in: digest.job_ids }
        }
      });
      
      const scoreMap = {};
      userJobStatuses.forEach(s => { scoreMap[s.job_id] = s.match_score; });

      const mappedJobs = jobs.map(j => ({
        ...j,
        match: scoreMap[j.id] || 0
      }));

      // Sort by match score desc
      mappedJobs.sort((a, b) => b.match - a.match);

      return {
        id: digest.id,
        date: digest.sent_at,
        match_count: jobs.length,
        jobs: mappedJobs
      };
    }));

    res.json(digestsWithJobs);
  } catch (error) {
    console.error('[API] Error fetching digests:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// USER PROFILE & FILTERS
// ==========================================

// GET /profile
router.get('/profile', requireAuth, async (req, res) => {
  try {
    let profile = await prisma.userProfile.findUnique({
      where: { id: req.user.id }
    });
    
    // If user profile doesn't exist yet, we create a blank one for them
    if (!profile) {
      profile = await prisma.userProfile.create({
        data: {
          id: req.user.id,
          role: 'user', // Default role
          email: req.user.email || null // Extracted from Supabase JWT
        }
      });
    }

    res.json(profile);
  } catch (error) {
    console.error('[API] Error fetching profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /profile (Upserts full profile, including filters)
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { technologies, location_pref, experience_level, keywords, notifications_enabled } = req.body;
    
    // Ensure email is always up to date from the JWT session per user request
    const email = req.user.email || null;

    const profile = await prisma.userProfile.upsert({
      where: { id: req.user.id },
      update: {
        technologies: technologies || undefined,
        location_pref: location_pref !== undefined ? location_pref : undefined,
        experience_level: experience_level !== undefined ? experience_level : undefined,
        keywords: keywords || undefined,
        notifications_enabled: notifications_enabled !== undefined ? notifications_enabled : undefined,
        email: email
      },
      create: {
        id: req.user.id,
        role: 'user',
        email: email,
        technologies: technologies || [],
        location_pref: location_pref || null,
        experience_level: experience_level || null,
        keywords: keywords || [],
        notifications_enabled: notifications_enabled !== undefined ? notifications_enabled : true,
      }
    });

    // Trigger instant matching in the background so the user doesn't have to wait 6 hours
    const { matchUserWithExistingJobs } = require('../scheduler/matcher');
    matchUserWithExistingJobs(req.user.id).catch(err => console.error(err));

    res.json(profile);
  } catch (error) {
    console.error('[API] Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /filters (Alias for profile fetching specific filter fields)
router.get('/filters', requireAuth, async (req, res) => {
  try {
    const profile = await prisma.userProfile.findUnique({
      where: { id: req.user.id }
    });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({
      technologies: profile.technologies,
      location_pref: profile.location_pref,
      experience_level: profile.experience_level,
      keywords: profile.keywords,
      notifications_enabled: profile.notifications_enabled
    });
  } catch (error) {
    console.error('[API] Error fetching filters:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /filters (Alias for specific profile updates)
router.put('/filters', requireAuth, async (req, res) => {
  try {
    // Only extract the filter fields
    const { technologies, location_pref, experience_level, keywords, notifications_enabled } = req.body;
    
    const profile = await prisma.userProfile.update({
      where: { id: req.user.id },
      data: {
        technologies: technologies !== undefined ? technologies : undefined,
        location_pref: location_pref !== undefined ? location_pref : undefined,
        experience_level: experience_level !== undefined ? experience_level : undefined,
        keywords: keywords !== undefined ? keywords : undefined,
        notifications_enabled: notifications_enabled !== undefined ? notifications_enabled : undefined,
      }
    });

    res.json(profile);
  } catch (error) {
    console.error('[API] Error updating filters:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// SOURCES (ADMIN ONLY)
// ==========================================

// GET /sources
router.get('/sources', requireAuth, async (req, res) => {
  try {
    const sources = await prisma.source.findMany();
    res.json(sources);
  } catch (error) {
    console.error('[API] Error fetching sources:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /sources (Admin only)
router.post('/sources', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, type, url, config, active } = req.body;

    if (!name || !type || !url || !config) {
      return res.status(400).json({ error: 'Missing required source fields' });
    }

    const source = await prisma.source.create({
      data: { name, type, url, config, active }
    });

    res.status(201).json(source);
  } catch (error) {
    console.error('[API] Error creating source:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /sources/:id (Admin only)
router.patch('/sources/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, url, config, active } = req.body;

    const source = await prisma.source.update({
      where: { id },
      data: {
        name: name !== undefined ? name : undefined,
        type: type !== undefined ? type : undefined,
        url: url !== undefined ? url : undefined,
        config: config !== undefined ? config : undefined,
        active: active !== undefined ? active : undefined,
      }
    });

    res.json(source);
  } catch (error) {
    console.error('[API] Error updating source:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
