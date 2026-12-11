require('dotenv').config({ path: '../.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[RLS-Test] Missing Supabase URL or Anon Key in environment.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testRLS() {
  console.log('[RLS-Test] Starting verification with anon key (unauthenticated user)...');

  // Test 1: Try to read Jobs (Allowed by Authenticated/Anon policies? Wait, we set it to authenticated only!)
  // Our policy: CREATE POLICY "Authenticated users can view jobs" ON "Job" FOR SELECT USING (auth.uid() IS NOT NULL);
  // So anon user should NOT be able to read Jobs.
  const { data: jobs, error: jobsError } = await supabase.from('Job').select('*').limit(1);
  if (jobsError) {
    console.log('[RLS-Test] Reading Jobs blocked as expected:', jobsError.message);
  } else if (jobs.length === 0) {
    console.log('[RLS-Test] Success: Reading Jobs returned 0 rows (RLS enforced).');
  } else {
    console.error('[RLS-Test] FAILURE: Unauthenticated user was able to read Jobs!');
  }

  // Test 2: Try to read UserProfiles (Should be blocked, only owner can read)
  const { data: profiles, error: profileError } = await supabase.from('UserProfile').select('*').limit(1);
  if (profileError) {
    console.log('[RLS-Test] Reading UserProfiles blocked as expected:', profileError.message);
  } else if (profiles.length === 0) {
    console.log('[RLS-Test] Success: Reading UserProfiles returned 0 rows (RLS enforced).');
  } else {
    console.error('[RLS-Test] FAILURE: Unauthenticated user was able to read UserProfiles!');
  }

  // Test 3: Try to insert into UserJobStatus (Should be blocked)
  const { error: insertError } = await supabase.from('UserJobStatus').insert({
    user_id: 'fake-id',
    job_id: 'fake-job-id',
    status: 'saved',
    stage: 'found'
  });

  if (insertError) {
    console.log('[RLS-Test] Inserting UserJobStatus blocked as expected:', insertError.message);
  } else {
    console.error('[RLS-Test] FAILURE: Unauthenticated user was able to insert UserJobStatus!');
  }

  console.log('[RLS-Test] Verification complete.');
}

testRLS();
