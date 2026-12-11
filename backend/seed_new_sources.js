const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sources = [
    {
      name: 'Remotive',
      type: 'api',
      url: 'https://remotive.com/api/remote-jobs',
      active: true,
      config: { mapping: { title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'publication_date' } }
    },
    {
      name: 'Arbeitnow',
      type: 'api',
      url: 'https://www.arbeitnow.com/api/job-board-api',
      active: true,
      config: { mapping: { title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'created_at' } }
    },
    {
      name: 'Jobicy',
      type: 'api',
      url: 'https://jobicy.com/api/v2/remote-jobs',
      active: true,
      config: { mapping: { title: 'jobTitle', company: 'companyName', description: 'jobDescription', url: 'url', date_posted: 'pubDate' } }
    },
    {
      name: 'Himalayas',
      type: 'api',
      url: 'https://himalayas.app/jobs/api',
      active: true,
      config: { mapping: { title: 'title', company: 'companyName', description: 'description', url: 'applicationLink', date_posted: 'pubDate' } }
    },
    {
      name: 'RemoteOK',
      type: 'api',
      url: 'https://remoteok.com/api',
      active: true,
      config: { mapping: { title: 'position', company: 'company', description: 'description', url: 'url', date_posted: 'date' } }
    },
    {
      name: 'Working Nomads',
      type: 'api',
      url: 'https://www.workingnomads.co/api/exposed_jobs/',
      active: true,
      config: { mapping: { title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'pub_date' } }