const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env.local' });

const prisma = new PrismaClient();
const adminSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seedPopulated() {
  const email = 'empty_dash_test@test.com';
  
  const { data: users } = await adminSupabase.auth.admin.listUsers();
  const existing = users.users.find(u => u.email === email);