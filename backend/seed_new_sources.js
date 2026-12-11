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
    },
    {
      name: 'WeWorkRemotely',
      type: 'rss',
      url: 'https://weworkremotely.com/categories/remote-programming-jobs.rss',
      active: true,
      config: { mapping: { title: 'title', company: 'creator', description: 'contentSnippet', url: 'link', date_posted: 'isoDate' } }
    },
    {
      name: 'JustRemote',
      type: 'rss',
      url: 'https://justremote.co/remote-jobs.rss',
      active: true,
      config: { mapping: { title: 'title', company: 'creator', description: 'contentSnippet', url: 'link', date_posted: 'isoDate' } }
    },
    {
      name: 'Hacker News Who is Hiring',
      type: 'hackernews',
      url: 'https://hn.algolia.com/api/v1/search_by_date',
      active: true,
      config: { mapping: { title: 'hn_title', company: 'hn_company', description: 'hn_description', url: 'hn_url', date_posted: 'hn_date' } }
    }
  ];

  for (const s of sources) {
    const existing = await prisma.source.findFirst({ where: { url: s.url } });
    if (existing) {
      await prisma.source.update({ where: { id: existing.id }, data: { config: s.config, type: s.type, active: s.active } });
      console.log(`Updated source: ${s.name}`);
    } else {
      await prisma.source.create({ data: s });
      console.log(`Created source: ${s.name}`);
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
