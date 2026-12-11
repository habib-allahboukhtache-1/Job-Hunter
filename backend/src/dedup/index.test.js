const { isDuplicate, mergeJobs, deduplicateJobs, normalizeForComparison } = require('./index');

describe('Deduplication Engine', () => {
  describe('normalizeForComparison', () => {
    it('should lowercase and remove special characters', () => {
      expect(normalizeForComparison('Company X — Backend Intern')).toBe('company x  backend intern');
    });
  });

  describe('isDuplicate', () => {
    it('should correctly identify inverted edge cases as duplicates', () => {
      const jobA = { title: 'Backend Intern', company: 'Company X' };
      const jobB = { title: 'Backend Engineering Internship', company: 'Company X' };
      
      // Using Dice Coefficient, these share enough bigrams to pass a 0.65 threshold
      const isDup = isDuplicate(jobA, jobB);
      expect(isDup).toBe(true);
    });

    it('should not mark completely different jobs as duplicates', () => {
      const jobA = { title: 'Frontend Developer', company: 'Tech Corp' };
      const jobB = { title: 'Backend Engineer', company: 'Tech Corp' };
      
      expect(isDuplicate(jobA, jobB)).toBe(false);
    });
  });

  describe('mergeJobs', () => {
    it('should combine URLs and technologies cleanly', () => {
      const jobA = {
        title: 'Backend Intern',
        company: 'Company X',
        url: 'https://site-a.com/job',
        source: 'RSS Feed',
        technologies: ['Node.js'],
        date_posted: new Date('2026-01-05T10:00:00Z'),
        description: 'Short desc'
      };
