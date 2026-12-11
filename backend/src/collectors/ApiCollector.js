const axios = require('axios');
const BaseCollector = require('./BaseCollector');

class ApiCollector extends BaseCollector {
  constructor(source) {
    super(source);
  }

  async fetch() {
    try {
      const response = await axios.get(this.source.url);
      let data = response.data;
      
      // Some APIs return data in a nested property (e.g. { jobs: [...] }).
      // This is a basic implementation assuming the API returns an array,
      // or we can fallback to extracting the first array we find.
      if (!Array.isArray(data)) {
        // Try to find an array in the object values
        const possibleArray = Object.values(data).find(val => Array.isArray(val));
        data = possibleArray || [data];