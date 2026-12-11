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