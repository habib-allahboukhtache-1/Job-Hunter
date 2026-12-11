const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });

const prisma = new PrismaClient();
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const adminSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);
const API_URL = 'http://localhost:4000/api';

async function runQA2() {
  console.log('--- STARTING BACKEND QA STAGE 2 ---');
  let results = { broken: [], improvements: [], verified: [] };

  try {
    // 1. Create a user
    const email = `test-qa2-${Date.now()}@test.com`;
    const password = 'TestPassword123!';
    const { data: userData } = await adminSupabase.auth.admin.createUser({ email, password, email_confirm: true });
    const uid = userData.user.id;
    const { data: loginData } = await supabase.auth.signInWithPassword({ email, password });
    const token = loginData.session.access_token;
    
    await prisma.userProfile.create({ data: { id: uid, email, role: 'user', notifications_enabled: true } });

    // 2. Test Status Pipeline
    console.log('Testing Status Pipeline...');
    const job = await prisma.job.create({ data: { title: 'Pipeline Test', company: 'Test', description: 'x', url: 'x', source: 'x', raw_hash: `hash_${Date.now()}` }});
    await prisma.userJobStatus.create({ data: { user_id: uid, job_id: job.id, status: 'new', stage: 'found' }});

    // Update status to 'applied' and stage to 'interview'
    await axios.patch(`${API_URL}/jobs/${job.id}/status`, { status: 'applied', stage: 'interview' }, { headers: { Authorization: `Bearer ${token}` } });
    
    const updatedStatus = await prisma.userJobStatus.findUnique({ where: { user_id_job_id: { user_id: uid, job_id: job.id } }});
    if (updatedStatus.status === 'applied' && updatedStatus.stage === 'interview') {
      results.verified.push('Status Pipeline: Successfully transitioned job to applied/interview via API');
    } else {
      results.broken.push('Status Pipeline: API failed to update job status and stage correctly');
    }

    // 3. Test Filters
    console.log('Testing Filters...');
    const { filterJobs } = require('./src/filters/index');
    const jobsToFilter = [
      { id: '1', technologies: ['React', 'Node'], location: 'Remote', description: '' },
      { id: '2', technologies: ['Vue'], location: 'New York', description: '' }
    ];
    const rules = { remote_only: true, required_technologies: ['React'] };
    const matched = filterJobs(jobsToFilter, rules);
    if (matched.length === 1 && matched[0].id === '1') {