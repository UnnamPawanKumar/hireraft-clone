const express = require('express');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const { authMiddleware, candidateOnly } = require('../middleware/auth');
const JobMatcher = require('../services/jobMatcher');

const router = express.Router();

router.get('/resume-details', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.userId });
    if (!resume) return res.status(404).json({ message: 'No resume found' });
    const analysis = { atsScore: resume.atsScore, skills: { listed: resume.skills, count: resume.skills.length, recommendations: resume.skills.length < 5 ? ['Add more technical skills', 'Include both hard and soft skills'] : [] }, keywords: { found: resume.keywords.filter(k => k.found).map(k => k.name), missing: resume.keywords.filter(k => !k.found).map(k => k.name) }, suggestions: resume.suggestions, experience: resume.experience, education: resume.education, improvements: getImprovements(resume) };
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/job-recommendations', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.userId });
    if (!resume) return res.status(404).json({ message: 'Please upload your resume first' });
    const jobs = await Job.find({ status: 'active' });
    const recommendations = JobMatcher.recommendJobs(resume, jobs, 10);
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/compare-job/:jobId', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.userId });
    if (!resume) return res.status(404).json({ message: 'Please upload your resume first' });
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const matchPercentage = JobMatcher.calculateMatchPercentage(resume, job);
    const skillsGap = getSkillsGap(resume.skills, job.skills);
    res.json({ matchPercentage, skillsGap, recommendations: skillsGap.map(skill => `Consider adding ${skill} to your resume`) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

function getImprovements(resume) {
  const improvements = [];
  if (resume.atsScore < 60) improvements.push('Your resume needs significant improvement to pass ATS filters');
  else if (resume.atsScore < 80) improvements.push('Good start, but there\'s room for improvement');
  else improvements.push('Excellent resume! You\'re well-prepared for ATS systems');
  if (resume.skills.length < 5) improvements.push('Add more relevant technical skills to increase match rate');
  const missingKeywords = resume.keywords.filter(k => !k.found).slice(0, 3);
  if (missingKeywords.length > 0) improvements.push(`Include keywords like: ${missingKeywords.map(k => k.name).join(', ')}`);
  return improvements;
}

function getSkillsGap(resumeSkills, jobSkills) {
  const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());
  return jobSkills.filter(jobSkill => !resumeSkillsLower.some(resumeSkill => resumeSkill.includes(jobSkill.toLowerCase()) || jobSkill.toLowerCase().includes(resumeSkill)));
}

module.exports = router;
