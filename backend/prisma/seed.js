const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create a fake RSS Source
  const rssSource = await prisma.source.create({
    data: {
      name: 'YCombinator Jobs RSS',
      type: 'rss',
      url: 'https://news.ycombinator.com/jobs.rss',
      config: {
        mapping: {
          title: 'title',
          description: 'description',
          url: 'link',
          date_posted: 'pubDate',
        },
      },
      active: true,
    },
  });
  console.log(`Created Source: ${rssSource.name}`);

  // 2. Create a fake JSON API Source
  const apiSource = await prisma.source.create({
    data: {
      name: 'GitHub Jobs Mock API',
      type: 'api',
      url: 'https://jobs.github.com/positions.json', // Note: this API is deprecated, just a mock
      config: {
        mapping: {
          title: 'title',
          company: 'company',
          location: 'location',
          description: 'description',
          url: 'url',
          date_posted: 'created_at',
        },
      },
      active: true,
    },
  });
  console.log(`Created Source: ${apiSource.name}`);

  // 3. Create a fake User Profile
  const userProfile = await prisma.userProfile.create({
    data: {
      role: 'Software Engineer',
      technologies: ['React', 'Node.js', 'PostgreSQL'],
      location_pref: 'Remote',
      experience_level: 'Mid-Level',
      keywords: ['frontend', 'fullstack'],
    },
  });
  console.log(`Created UserProfile: ${userProfile.role}`);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
