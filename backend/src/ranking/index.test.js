const { scoreJob } = require('./index');

describe('Ranking Engine', () => {
  
  const userProfile = {
    technologies: ['React', 'Node.js'],
    keywords: ['frontend', 'startup'],
    experience_level: 'Internship',
    location_pref: 'Remote'
  };

  // Max score for this user:
  // Techs (2 * 20 = 40)
  // Keywords (2 * 20 = 40)
  // Internship (20)
  // Remote (10)
  // Total max = 110

  it('should score 100% for a perfect match', () => {
    const perfectJob = {
      title: 'Frontend Intern',
      description: 'Startup looking for a remote intern working with React and Node.js.',
      location: 'Remote',
      technologies: ['React', 'Node.js']
    };
    
    // Tech: 40
    // Keyword: 'frontend', 'startup' in desc/title -> 40
    // Internship: 'Intern' in title -> 20
    // Remote: 'Remote' in location -> 10
    // Total = 110/110 = 100%
    
    expect(scoreJob(perfectJob, userProfile)).toBe(100);
  });

  it('should score 0% for no matches', () => {
    const terribleJob = {
      title: 'Backend Manager',
      description: 'Corporate enterprise looking for on-site Java developer.',