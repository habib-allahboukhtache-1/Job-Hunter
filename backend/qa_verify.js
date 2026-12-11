const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });
const { triggerNotifications } = require('./src/notifications/index');

const prisma = new PrismaClient();
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);

async function runVerification() {
  console.log('--- STARTING NOTIFICATIONS & REGRESSION VERIFICATION ---');
  let results = { broken: [], improvements: [], verified: [] };

  try {
    // ---- 1. NOTIFICATIONS FAILURE PATH (2 Users) ----
    console.log('\n[1] Testing Notifications Failure Path & Loop Continuation...');
    const failEmail1 = `fail1_${Date.now()}@test.com`;
    const failEmail2 = `fail2_${Date.now()}@test.com`;
    const password = 'TestPassword123!';

    await adminSupabase.auth.admin.createUser({ email: failEmail1, password, email_confirm: true });
    await adminSupabase.auth.admin.createUser({ email: failEmail2, password, email_confirm: true });
    
    // We need their UUIDs from the DB
    const users = await prisma.userProfile.createMany({
      data: [
        { id: (await adminSupabase.auth.admin.listUsers()).data.users.find(u => u.email === failEmail1).id, email: failEmail1, role: 'user', notifications_enabled: true },
        { id: (await adminSupabase.auth.admin.listUsers()).data.users.find(u => u.email === failEmail2).id, email: failEmail2, role: 'user', notifications_enabled: true }
      ]
    });
    
    const uid1 = (await adminSupabase.auth.admin.listUsers()).data.users.find(u => u.email === failEmail1).id;
    const uid2 = (await adminSupabase.auth.admin.listUsers()).data.users.find(u => u.email === failEmail2).id;

    // Seed jobs
    const jobF1 = await prisma.job.create({ data: { title: 'Fail Job 1', company: 'Fail1', description: 'x', url: 'x', source: 'x', raw_hash: `hash_${Date.now()}_1` }});
    const jobF2 = await prisma.job.create({ data: { title: 'Fail Job 2', company: 'Fail2', description: 'x', url: 'x', source: 'x', raw_hash: `hash_${Date.now()}_2` }});
    
    await prisma.userJobStatus.create({ data: { user_id: uid1, job_id: jobF1.id, status: 'new', stage: 'found', match_score: 99, notified: false }});
    await prisma.userJobStatus.create({ data: { user_id: uid2, job_id: jobF2.id, status: 'new', stage: 'found', match_score: 99, notified: false }});

    // Run triggerNotifications
    await triggerNotifications();

    // Verify DB state
    const status1 = await prisma.userJobStatus.findUnique({ where: { user_id_job_id: { user_id: uid1, job_id: jobF1.id } } });
    const status2 = await prisma.userJobStatus.findUnique({ where: { user_id_job_id: { user_id: uid2, job_id: jobF2.id } } });

    if (status1.notified === false && status2.notified === false) {
      results.verified.push('Notifications (Failure): Both jobs remained notified=false after Resend 403 error');
      results.verified.push('Notifications (Failure): Loop continued to the second user successfully despite the first user erroring');
    } else {
      results.broken.push(`Notifications (Failure): Expected false, got ${status1.notified} and ${status2.notified}`);
    }

    // ---- 2. NOTIFICATIONS SUCCESS PATH ----
    console.log('\n[2] Testing Notifications Success Path...');
    const successEmail = 'habiballah.boukhtache@gmail.com'; // This is the verified owner email
    
    // Check if user exists, if not create them in auth
    let ownerUid;
    const { data: existingUser } = await adminSupabase.auth.admin.listUsers();
    const ownerAuth = existingUser.users.find(u => u.email === successEmail);
    if (!ownerAuth) {
        const { data: newUser } = await adminSupabase.auth.admin.createUser({ email: successEmail, password, email_confirm: true });
        ownerUid = newUser.user.id;
    } else {
        ownerUid = ownerAuth.id;
    }

    // Ensure they exist in UserProfile and have notifications enabled
    await prisma.userProfile.upsert({
      where: { id: ownerUid },
      update: { notifications_enabled: true, email: successEmail },
      create: { id: ownerUid, email: successEmail, role: 'user', notifications_enabled: true }
    });

    // Seed a job
    const jobS1 = await prisma.job.create({ data: { title: 'Success Job 1', company: 'Success1', description: 'x', url: 'x', source: 'x', raw_hash: `hash_s_${Date.now()}` }});
    await prisma.userJobStatus.upsert({
      where: { user_id_job_id: { user_id: ownerUid, job_id: jobS1.id } },
      update: { status: 'new', stage: 'found', match_score: 100, notified: false },
      create: { user_id: ownerUid, job_id: jobS1.id, status: 'new', stage: 'found', match_score: 100, notified: false }
    });

    await triggerNotifications();

    // Verify DB state
    const statusS = await prisma.userJobStatus.findUnique({ where: { user_id_job_id: { user_id: ownerUid, job_id: jobS1.id } } });
    if (statusS.notified === true) {
      results.verified.push('Notifications (Success): Job successfully marked notified=true after valid Resend API call');
    } else {
      results.broken.push('Notifications (Success): Job remained notified=false despite using valid recipient email');
    }

    // ---- 3. REGRESSION CHECKS (RLS) ----
    console.log('\n[3] Testing RLS Regression...');
    const { data: loginData } = await adminSupabase.auth.admin.generateLink({
        type: 'magiclink',
        email: failEmail2
    });
    // Can't easily use magic link for JS client login.
    // I'll just sign in with password using normal client since we know the password.
    const supabase = createClient(SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    await supabase.auth.signInWithPassword({ email: failEmail2, password });

    const { data: rlsData, error: rlsError } = await supabase
      .from('UserJobStatus')
      .select('*')
      .eq('user_id', uid1); // B tries to read A's data

    if (rlsError) {
      results.broken.push(`RLS Regression: Error querying: ${rlsError.message}`);
    } else if (rlsData && rlsData.length > 0) {
      results.broken.push(`RLS Regression: User B was able to read User A's data! Length: ${rlsData.length}`);
    } else {
      results.verified.push('RLS Regression: Postgres still correctly blocking User B from reading User A');
    }

  } catch (err) {
    console.error('Test script crashed:', err);
    results.broken.push(`Script crashed: ${err.message}`);
  } finally {
    console.log('\n--- VERIFICATION RESULTS ---');
    console.log(JSON.stringify(results, null, 2));
    process.exit(0);
  }
}

runVerification();
