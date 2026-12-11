class BaseCollector {
  constructor(source) {
    this.source = source;
  }

  /**
   * Fetches data from the source and normalizes it into a standard RawJob array format.
   * Must be implemented by subclasses.
   * @returns {Promise<Array<{ payload: object }>>}
   */
  async fetch() {
    throw new Error('fetch() must be implemented by subclass');
  }
}

module.exports = BaseCollector;
