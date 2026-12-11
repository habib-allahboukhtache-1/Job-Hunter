const Parser = require('rss-parser');
const BaseCollector = require('./BaseCollector');

class RssCollector extends BaseCollector {
  constructor(source) {
    super(source);
    this.parser = new Parser();
  }

  async fetch() {
    try {
      const feed = await this.parser.parseURL(this.source.url);
      
      // Map RSS items to RawJob payloads
      return feed.items.map(item => ({
        payload: {
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          contentSnippet: item.contentSnippet,
          content: item.content,
          guid: item.guid,
          ...item
        }
      }));
    } catch (error) {
      console.error(`[RssCollector] Error fetching RSS from ${this.source.url}:`, error.message);
      throw error;
    }
  }
}

module.exports = RssCollector;
