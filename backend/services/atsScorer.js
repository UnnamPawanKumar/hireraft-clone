class ATSScorer {
  static calculateScore(resumeText, jobDescription = null) {
    let score = 0;
    if (this.hasContactInfo(resumeText)) score += 10;
    if (this.hasProfessionalSummary(resumeText)) score += 10;
    score += this.evaluateExperience(resumeText);
    score += this.evaluateSkills(resumeText);
    if (this.hasEducation(resumeText)) score += 10;
    if (this.hasCertifications(resumeText)) score += 5;
    score += this.evaluateKeywordDensity(resumeText);
    score += this.evaluateFormatting(resumeText);
    let matchScore = 0;
    if (jobDescription) {
      matchScore = this.calculateMatchScore(resumeText, jobDescription);
      score = (score + matchScore) / 2;
    }
    return Math.min(Math.round(score), 100);
  }
  
  static hasContactInfo(text) {
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phonePattern = /(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/;
    return emailPattern.test(text) && phonePattern.test(text);
  }
  
  static hasProfessionalSummary(text) {
    const summaryKeywords = ['summary', 'profile', 'about me', 'professional summary'];
    const textLower = text.toLowerCase();
    return summaryKeywords.some(keyword => textLower.includes(keyword));
  }
  
  static evaluateExperience(text) {
    const experienceIndicators = ['experience', 'work history', 'employment', 'job'];
    const textLower = text.toLowerCase();
    let points = 0;
    for (const indicator of experienceIndicators) {
      if (textLower.includes(indicator)) { points += 5; break; }
    }
    const yearPattern = /\d+\+?\s*years?/i;
    if (yearPattern.test(text)) points += 10;
    return Math.min(points, 15);
  }
  
  static evaluateSkills(text) {
    const skillsSection = this.extractSection(text, 'skills');
    if (!skillsSection) return 0;
    const skillItems = skillsSection.split(/\n|,|•/).filter(s => s.trim().length > 0);
    let points = 0;
    if (skillItems.length >= 10) points = 20;
    else if (skillItems.length >= 7) points = 15;
    else if (skillItems.length >= 5) points = 10;
    else if (skillItems.length >= 3) points = 5;
    return points;
  }
  
  static hasEducation(text) {
    const educationKeywords = ['education', 'university', 'college', 'degree', 'bachelor', 'master'];
    const textLower = text.toLowerCase();
    return educationKeywords.some(keyword => textLower.includes(keyword));
  }
  
  static hasCertifications(text) {
    const certKeywords = ['certification', 'certified', 'certificate', 'license'];
    const textLower = text.toLowerCase();
    return certKeywords.some(keyword => textLower.includes(keyword));
  }
  
  static evaluateKeywordDensity(text) {
    const importantKeywords = ['achieved', 'managed', 'developed', 'implemented', 'led', 'created'];
    const words = text.toLowerCase().split(/\s+/);
    let density = 0;
    for (const keyword of importantKeywords) {
      const count = words.filter(word => word.includes(keyword)).length;
      if (count > 0) density += 3;
    }
    return Math.min(density, 20);
  }
  
  static evaluateFormatting(text) {
    let points = 0;
    const wordCount = text.split(/\s+/).length;
    if (wordCount >= 500 && wordCount <= 1000) points += 5;
    else if (wordCount > 300) points += 3;
    if (text.includes('•') || text.includes('-')) points += 5;
    return points;
  }
  
  static calculateMatchScore(resumeText, jobDescription) {
    const resumeWords = new Set(resumeText.toLowerCase().split(/\s+/));
    const jobWords = jobDescription.toLowerCase().split(/\s+/);
    let matches = 0;
    const uniqueJobWords = new Set(jobWords);
    for (const word of uniqueJobWords) {
      if (word.length > 3 && resumeWords.has(word)) matches++;
    }
    return (matches / uniqueJobWords.size) * 100;
  }
  
  static extractSection(text, sectionName) {
    const lines = text.split('\n');
    let inSection = false;
    let sectionContent = [];
    for (const line of lines) {
      const lineLower = line.toLowerCase();
      if (lineLower.includes(sectionName.toLowerCase())) { inSection = true; continue; }
      if (inSection) {
        if (lineLower.match(/^[a-z]/) && line.length < 50) break;
        sectionContent.push(line);
      }
    }
    return sectionContent.join('\n');
  }
}

module.exports = ATSScorer;
