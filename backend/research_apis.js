const axios = require('axios');

async function testApi(name, url, isRss = false) {
  try {
    const res = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }});
    console.log(`\n--- ${name} ---`);
    if (isRss) {
      console.log('RSS Feed loaded successfully (length ' + res.data.length + ' chars)');
      return;
    }
    
    // Attempt to extract the array of jobs
    let jobs = null;
    if (Array.isArray(res.data)) jobs = res.data;
    else if (res.data.jobs) jobs = res.data.jobs;
    else if (res.data.data) jobs = res.data.data;
    else if (res.data.hits) jobs = res.data.hits; // For Algolia

    if (jobs && jobs.length > 0) {
      console.log(`Found ${jobs.length} jobs. Sample job keys:`);
      console.log(Object.keys(jobs[0]));
    } else {
      console.log('Could not find jobs array in response. Keys:', Object.keys(res.data));
    }
  } catch (err) {
    console.error(`\n--- ${name} --- FAILED: ${err.message}`);
  }
}

async function run() {
  await testApi('Remotive', 'https://remotive.com/api/remote-jobs?limit=5');
  await testApi('Arbeitnow', 'https://www.arbeitnow.com/api/job-board-api');
  await testApi('RemoteOK', 'https://remoteok.com/api');
  await testApi('Jobicy', 'https://jobicy.com/api/v2/remote-jobs?count=5');
  await testApi('Himalayas', 'https://himalayas.app/jobs/api?limit=5');
  await testApi('WeWorkRemotely RSS', 'https://weworkremotely.com/categories/remote-programming-jobs.rss', true);
  await testApi('Working Nomads API', 'https://www.workingnomads.co/api/exposed_jobs/');
  await testApi('JustRemote API', 'https://justremote.co/api/jobs'); // Guessing API
  await testApi('JustRemote RSS', 'https://justremote.co/remote-jobs.rss', true); // Guessing RSS
  await testApi('Hacker News Algolia', 'https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&query=Who%20is%20Hiring');
}

run();
