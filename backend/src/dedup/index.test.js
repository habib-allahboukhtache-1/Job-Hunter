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

      const jobB = {
        title: 'Backend Engineering Internship',
        company: 'Company X',
        url: 'https://site-b.com/job',
        source: 'API Feed',
        technologies: ['React', 'Node.js'],
        date_posted: new Date('2026-01-01T10:00:00Z'), // Earlier
        description: 'A much longer description that we should keep'
      };

      const merged = mergeJobs(jobA, jobB);

      expect(merged.url).toBe('https://site-a.com/job,https://site-b.com/job');
      expect(merged.source).toBe('RSS Feed,API Feed');
      expect(merged.technologies).toEqual(expect.arrayContaining(['Node.js', 'React']));
      expect(merged.technologies.length).toBe(2);
      expect(merged.date_posted.toISOString()).toBe(new Date('2026-01-01T10:00:00Z').toISOString());
      expect(merged.description).toBe('A much longer description that we should keep');
    });
  });

  describe('deduplicateJobs', () => {
    it('should reduce a list of jobs with duplicates down to unique ones', () => {
      const jobs = [
        { id: 1, title: 'Software Engineer', company: 'Google', url: 'url1' },
        { id: 2, title: 'Software Engineer', company: 'Google', url: 'url2' },
        { id: 3, title: 'Product Manager', company: 'Google', url: 'url3' },
      ];

      const deduped = deduplicateJobs(jobs);
      expect(deduped.length).toBe(2);
      
      const sweJob = deduped.find(j => j.title === 'Software Engineer');
      expect(sweJob.url).toBe('url1,url2');
    });
  });
});
