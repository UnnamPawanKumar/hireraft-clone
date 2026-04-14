const pdfParse = require('pdf-parse');

class ResumeParser {
  static async extractTextFromPDF(buffer) {
    try {
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      throw new Error('Failed to parse PDF: ' + error.message);
    }
  }

  static extractSkills(text) {
    const skillsSet = new Set();
    const commonSkills = ['JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'Angular', 'Vue.js', 'Spring Boot', 'Django', 'Flask', 'SQL', 'MongoDB', 'PostgreSQL', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Git', 'REST API', 'GraphQL', 'TypeScript', 'HTML', 'CSS', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Flutter', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Data Science', 'DevOps'];
    const textLower = text.toLowerCase();
    commonSkills.forEach(skill => { if (textLower.includes(skill.toLowerCase())) skillsSet.add(skill); });
    return Array.from(skillsSet);
  }

  static extractExperience(text) {
    const patterns = [/(\d+)\+?\s*years?/i, /(\d+)\s*\+\s*years?/i, /experience[:\s]+(\d+)/i];
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return match[1] + ' years';
    }
    return 'Not specified';
  }

  static extractEducation(text) {
    const educationKeywords = ['Bachelor', 'Master', 'PhD', 'B.Sc', 'M.Sc', 'B.Tech', 'M.Tech', 'MBA'];
    const textLower = text.toLowerCase();
    for (const keyword of educationKeywords) {
      if (textLower.includes(keyword.toLowerCase())) return keyword;
    }
    return 'Not specified';
  }

  static extractKeywords(text) {
    const keywords = ['leadership', 'team management', 'project management', 'agile', 'scrum', 'communication', 'problem solving', 'critical thinking', 'analytical', 'database', 'cloud', 'security', 'testing', 'deployment'];
    const textLower = text.toLowerCase();
    return keywords.map(keyword => ({ name: keyword, found: textLower.includes(keyword.toLowerCase()), count: (textLower.match(new RegExp(keyword.toLowerCase(), 'g')) || []).length }));
  }

  static generateSuggestions(keywords, skills) {
    const suggestions = [];
    const missingKeywords = keywords.filter(k => !k.found);
    if (missingKeywords.length > 0) suggestions.push(`Consider adding these keywords: ${missingKeywords.slice(0, 3).map(k => k.name).join(', ')}`);
    if (skills.length < 5) suggestions.push('Add more relevant technical skills to improve your ATS score');
    return suggestions;
  }
}

module.exports = ResumeParser;
