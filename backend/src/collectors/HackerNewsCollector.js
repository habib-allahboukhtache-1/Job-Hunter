const axios = require('axios');
const BaseCollector = require('./BaseCollector');

class HackerNewsCollector extends BaseCollector {
  constructor(source) {
    super(source);
  }

  async fetch() {
    try {
      // 1. Fetch the latest "Who is Hiring" thread
      const threadRes = await axios.get('https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&query=Who%20is%20Hiring');
      if (!threadRes.data.hits || threadRes.data.hits.length === 0) {
        console.log('[HackerNewsCollector] No "Who is Hiring" threads found.');
        return [];
      }

      const latestThreadId = threadRes.data.hits[0].objectID;
      console.log(`[HackerNewsCollector] Found latest thread: ${latestThreadId}`);

      // 2. Fetch the comments for this thread
      // We limit to 100 to avoid overloading the pipeline in this initial run, but it can be increased.
      const commentsRes = await axios.get(`https://hn.algolia.com/api/v1/search?tags=comment,story_${latestThreadId}&hitsPerPage=100`);
      
      const comments = commentsRes.data.hits || [];
      
      // 3. Pre-process the unstructured comments into a semi-structured payload
      return comments.map(hit => {
        const text = hit.comment_text || '';
        
        // Basic heuristic: the first line usually contains the company and role
        // Format is often: "Company | Role | Location" or similar
        const firstLine = text.split(/<p>|\n/)[0].replace(/<[^>]*>?/gm, '').trim();