const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });

const prisma = new PrismaClient();
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const API_URL = 'http://localhost:4000/api';

async function runQA() {
  console.log('--- STARTING BACKEND QA ---');
  let results = {
    broken: [],
    improvements: [],
    verified: []
  };

  try {
    // 1. Create two test users
    console.log('Creating Test Users...');
    const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const adminSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const emailA = `test-a-${Date.now()}@test.com`;
    const emailB = `test-b-${Date.now()}@test.com`;
    const password = 'TestPassword123!';

    const { data: userAData, error: errA } = await adminSupabase.auth.admin.createUser({ email: emailA, password, email_confirm: true });
    const { data: userBData, error: errB } = await adminSupabase.auth.admin.createUser({ email: emailB, password, email_confirm: true });

    if (errA || errB) {
      console.log('Error creating users:', errA || errB);
      return;
    }

    // Now sign in to get their session tokens
    const { data: loginA } = await supabase.auth.signInWithPassword({ email: emailA, password });
    const { data: loginB } = await supabase.auth.signInWithPassword({ email: emailB, password });

    const tokenA = loginA.session.access_token;
    const tokenB = loginB.session.access_token;
    const uidA = loginA.user.id;
    const uidB = loginB.user.id;

    // Create UserProfile rows so FK constraints pass
    await prisma.userProfile.create({ data: { id: uidA, email: emailA, role: 'user', notifications_enabled: true } });
    await prisma.userProfile.create({ data: { id: uidB, email: emailB, role: 'user', notifications_enabled: true } });

    // 2. Auth edge cases
    console.log('Testing Auth Edge Cases...');
    try {
      await axios.get(`${API_URL}/profile`, { headers: { Authorization: `Bearer invalid_token` } });
      results.broken.push('Auth: Invalid token allowed access to /profile');
    } catch (e) {
      if (e.response && e.response.status === 401) {
        results.verified.push('Auth: Invalid token correctly rejected with 401');
      } else {
        results.broken.push(`Auth: Invalid token returned unexpected status ${e.response?.status}`);
      }
    }

    // 3. Admin-only endpoints
    console.log('Testing Admin Endpoints...');
    try {
      // User A is not admin
      await axios.post(`${API_URL}/sources`, { name: 'Test', type: 'api', url: 'http', config: {} }, {
        headers: { Authorization: `Bearer ${tokenA}` }
      });
      results.broken.push('Admin: Non-admin user was able to POST /sources');
    } catch (e) {
      if (e.response && (e.response.status === 403 || e.response.status === 401)) {
        results.verified.push('Admin: Non-admin correctly rejected from /sources write endpoints');
      } else {
        results.broken.push(`Admin: Non-admin rejection failed or returned ${e.response?.status}`);
      }
    }

    // 4. Multi-user isolation & RLS
    console.log('Testing Multi-user Isolation (API & RLS)...');
    
    // Seed a job and status for User A
    const job = await prisma.job.create({
      data: { title: 'QA Engineer', company: 'QA Corp', description: 'Test', url: 'http://test', source: 'test', raw_hash: `hash_${Date.now()}` }
    });
    await prisma.userJobStatus.create({
      data: { user_id: uidA, job_id: job.id, status: 'new', stage: 'found' }
    });

    // Test API: User B tries to fetch User A's data (if API allowed passing user ID, but it uses req.user.id. Let's see if we can trick it)
    // Actually the API uses req.user.id from JWT, so B can't request A's data through standard GET /jobs.
    // Let's test RLS directly via Supabase JS client with User B's token.
    const supabaseB = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${tokenB}` } }
    });

    const { data: rlsData, error: rlsError } = await supabaseB
      .from('UserJobStatus')
      .select('*')
      .eq('user_id', uidA);

    if (rlsError) {
      results.broken.push(`RLS: Failed to query UserJobStatus entirely: ${rlsError.message}`);
    } else if (rlsData && rlsData.length > 0) {
      results.broken.push(`RLS: User B was able to read User A's UserJobStatus row! (Length: ${rlsData.length})`);
    } else {
      results.verified.push('RLS: Postgres successfully blocked User B from reading User A\'s UserJobStatus');
    }

    // 5. Deduplication in practice
    console.log('Testing Deduplication...');
    // We can insert 2 raw jobs directly and run the dedup logic via API or directly.
    const { deduplicateJobs } = require('./src/dedup/index');
    const allJobsBefore = await prisma.job.findMany();
    const raw1 = await prisma.job.create({ data: { title: 'Frontend Developer', company: 'Tech Inc', description: 'desc1', url: 'url1', source: 's1', raw_hash: `h1_${Date.now()}` }});
    const raw2 = await prisma.job.create({ data: { title: 'Front End Developer', company: 'Tech Inc.', description: 'desc2', url: 'url2', source: 's2', raw_hash: `h2_${Date.now()}` }});
    
    // We must run dedup manually to see if it merges
    const allJobsForDedup = [raw1, raw2];
    const deduped = deduplicateJobs(allJobsForDedup);
    if (deduped.length === 1) {
      results.verified.push('Deduplication: Correctly merged "Frontend Developer at Tech Inc" and "Front End Developer at Tech Inc."');
    } else {
      results.broken.push(`Deduplication: Failed to merge similar jobs. Resulted in ${deduped.length} jobs.`);
    }

    // 6. Pipeline Resilience
    console.log('Testing Pipeline Resilience...');
    const { runCollectors } = require('./src/collectors/index');
    // Seed a bad source
    const badSource = await prisma.source.create({
      data: { name: 'Bad Source', type: 'api', url: 'http://localhost:9999/doesnotexist', active: true, config: {} }
    });
    
    try {
      await runCollectors();
      results.verified.push('Pipeline: Scheduler gracefully handled a malformed/broken source without crashing');
    } catch (e) {
      results.broken.push(`Pipeline: Scheduler crashed when hitting a broken feed: ${e.message}`);
    } finally {
      await prisma.source.delete({ where: { id: badSource.id } });
    }

  } catch (error) {
    console.error('QA Script Error:', error);
  } finally {
    console.log('\n--- RESULTS ---');
    console.log(JSON.stringify(results, null, 2));
    process.exit(0);
  }
}

runQA();
