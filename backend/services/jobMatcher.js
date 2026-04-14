class JobMatcher {
  static calculateMatchPercentage(resume, job) {
    let score = 0;
    const skillsMatch = this.calculateSkillsMatch(resume.skills, job.skills);
    score += skillsMatch * 0.4;
    const experienceMatch = this.calculateExperienceMatch(resume.experience, job.experience);
    score += experienceMatch * 0.25;
    const keywordMatch = this.calculateKeywordMatch(resume.extractedText, job.description);
    score += keywordMatch * 0.20;
    const locationMatch = this.calculateLocationMatch(resume.extractedText, job.location);
    score += locationMatch * 0.15;
    return Math.round(score);
  }
  
  static calculateSkillsMatch(resumeSkills, jobSkills) {
    if (!resumeSkills || !jobSkills || jobSkills.length === 0) return 0;
    const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());
    const jobSkillsLower = jobSkills.map(s => s.toLowerCase());
    let matches = 0;
    for (const jobSkill of jobSkillsLower) {
      if (resumeSkillsLower.some(skill => skill.includes(jobSkill) || jobSkill.includes(skill))) matches++;
    }
    return (matches / jobSkills.length) * 100;
  }
  
  static calculateExperienceMatch(resumeExp, jobExp) {
    const extractYears = (expString) => { const match = expString.match(/(\d+)/); return match ? parseInt(match[1]) : 0; };
    const resumeYears = extractYears(resumeExp);
    const jobYears = extractYears(jobExp);
    if (resumeYears >= jobYears) return 100;
    if (resumeYears === 0) return 0;
    return (resumeYears / jobYears) * 100;
  }
  
  static calculateKeywordMatch(resumeText, jobText) {
    const resumeWords = resumeText.toLowerCase().split(/\s+/);
    const jobWords = jobText.toLowerCase().split(/\s+/);
    const uniqueJobWords = [...new Set(jobWords)].filter(w => w.length > 3);
    let matches = 0;
    for (const word of uniqueJobWords) {
      if (resumeWords.includes(word)) matches++;
    }
    return (matches / uniqueJobWords.length) * 100;
  }
  
  static calculateLocationMatch(resumeText, jobLocation) {
    const resumeLower = resumeText.toLowerCase();
    const jobLocationLower = jobLocation.toLowerCase();
    if (jobLocationLower.includes('remote') && resumeLower.includes('remote')) return 100;
    if (resumeLower.includes(jobLocationLower)) return 100;
    return 50;
  }
  
  static recommendJobs(resume, jobs, limit = 10) {
    const scoredJobs = jobs.map(job => ({ job, matchPercentage: this.calculateMatchPercentage(resume, job) }));
    scoredJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);
    return scoredJobs.slice(0, limit);
  }
}

module.exports = JobMatcher;
