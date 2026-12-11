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

  // Respond immediately to prevent timeouts (202 Accepted)
  res.status(202).json({ message: 'Pipeline execution started in the background.' });
  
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
    