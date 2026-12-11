const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });

const prisma = new PrismaClient();
const adminSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seedPopulated() {
  const email = 'empty_dash_test@test.com';
  
  const { data: users } = await adminSupabase.auth.admin.listUsers();
  const existing = users.users.find(u => u.email === email);
  
  if (existing) {
    const job = await prisma.job.create({ data: { title: 'React Developer (Verified)', company: 'Verify Corp', location: 'Remote', technologies: ['React', 'Node'], description: 'x', url: 'https://example.com', source: 'x', raw_hash: `hash_ver_${Date.now()}` }});
    await prisma.userJobStatus.create({ data: { user_id: existing.id, job_id: job.id, status: 'new', stage: 'found', match_score: 95, notified: false }});
    console.log('Job inserted successfully for', email);
  } else {
    console.log('User not found!');
  }
}
seedPopulated();
