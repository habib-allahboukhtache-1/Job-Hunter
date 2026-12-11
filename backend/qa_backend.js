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