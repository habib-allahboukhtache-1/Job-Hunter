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
      expect(isInternship(jobs[2])).toBe(true); // "Co-op" in title
    });
  });

  describe('isRecentEnough', () => {
    it('should filter jobs older than max_days', () => {
      expect(isRecentEnough(jobs[0], 5)).toBe(true); // 2 days <= 5
      expect(isRecentEnough(jobs[1], 5)).toBe(false); // 10 days > 5
      expect(isRecentEnough(jobs[2], 14)).toBe(false); // 30 days > 14
    });
  });

  describe('hasRequiredTechnologies', () => {
    it('should enforce ALL required technologies are present', () => {
      expect(hasRequiredTechnologies(jobs[0], ['Node.js'])).toBe(true);
      expect(hasRequiredTechnologies(jobs[0], ['node.js', 'postgresql'])).toBe(true);
      expect(hasRequiredTechnologies(jobs[0], ['Node.js', 'React'])).toBe(false);
    });
  });

  describe('filterJobs (Integration)', () => {
    it('should filter correctly based on multiple rules', () => {
      const rules = {
        remote_only: true,
        internship_only: true,
        max_days_since_posted: 14
      };

      const result = filterJobs(jobs, rules);
      
      // Job 1 is remote and recent, but NOT an internship
      // Job 2 is remote, internship, and recent enough (10 days <= 14)
      // Job 3 is internship, but NOT remote and NOT recent enough
      
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(2);
    });

    it('should return all jobs if no rules are specified', () => {
      const result = filterJobs(jobs, {});
      expect(result.length).toBe(3);
    });
  });

});
