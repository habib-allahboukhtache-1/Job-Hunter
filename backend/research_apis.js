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