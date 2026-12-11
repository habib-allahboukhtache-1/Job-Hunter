const { filterJobs, isRemote, isInternship, isRecentEnough, hasRequiredTechnologies } = require('./index');

describe('Filtering Engine', () => {
  
  const jobs = [
    {
      id: 1,
      title: 'Backend Engineer',
      company: 'Tech Corp',
      location: 'Remote',
      description: 'Looking for a Node.js dev.',
      technologies: ['Node.js', 'PostgreSQL'],
      date_posted: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    },
    {
      id: 2,
      title: 'Frontend Intern',
      company: 'Startup Inc',
      location: 'San Francisco, CA',
      description: 'Learn React on the job. Work from home allowed on Fridays.',
      technologies: ['React'],
      date_posted: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
    },
    {
      id: 3,
      title: 'Data Science Co-op',
      company: 'Big Data LLC',
      location: 'New York, NY',
      description: 'On-site data science co-op role.',
      technologies: ['Python', 'SQL'],
      date_posted: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
    }
  ];

  describe('isRemote', () => {
    it('should identify remote jobs by location or description', () => {
      expect(isRemote(jobs[0])).toBe(true); // "Remote" in location
      expect(isRemote(jobs[1])).toBe(true); // "Work from home" in description
      expect(isRemote(jobs[2])).toBe(false);
    });
  });

  describe('isInternship', () => {
    it('should identify internships by title or description', () => {
      expect(isInternship(jobs[0])).toBe(false);
      expect(isInternship(jobs[1])).toBe(true); // "Intern" in title