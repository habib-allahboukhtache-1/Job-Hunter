const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });

const prisma = new PrismaClient();
const adminSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seedEmpty() {
  const email = 'empty_dash_test@test.com';
  const password = 'TestPassword123!';
  
  // Cleanup if exists
  const { data: users } = await adminSupabase.auth.admin.listUsers();
  const existing = users.users.find(u => u.email === email);
  if (existing) {
    await prisma.userJobStatus.deleteMany({ where: { user_id: existing.id }});
    await adminSupabase.auth.admin.deleteUser(existing.id);
  }

  const { data: user } = await adminSupabase.auth.admin.createUser({ email, password, email_confirm: true });
  await prisma.userProfile.create({ data: { id: user.user.id, email, role: 'user', notifications_enabled: true } });
  
  console.log(`Created empty user: ${email} / ${password} (ID: ${user.user.id})`);
}
seedEmpty();
