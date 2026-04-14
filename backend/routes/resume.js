const express = require('express');
const fs = require('fs');
const Resume = require('../models/Resume');
const { authMiddleware, candidateOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const ResumeParser = require('../services/resumeParser');
const ATSScorer = require('../services/atsScorer');

const router = express.Router();

router.post('/upload', authMiddleware, candidateOnly, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a PDF file' });
    const pdfBuffer = fs.readFileSync(req.file.path);
    const extractedText = await ResumeParser.extractTextFromPDF(pdfBuffer);
    const skills = ResumeParser.extractSkills(extractedText);
    const experience = ResumeParser.extractExperience(extractedText);
    const education = ResumeParser.extractEducation(extractedText);
    const keywords = ResumeParser.extractKeywords(extractedText);
    const suggestions = ResumeParser.generateSuggestions(keywords, skills);
    const atsScore = ATSScorer.calculateScore(extractedText);
    const resume = new Resume({ userId: req.userId, fileName: req.file.originalname, fileUrl: req.file.path, extractedText, atsScore, keywords, suggestions, skills, experience, education });
    await resume.save();
    fs.unlinkSync(req.file.path);
    res.status(201).json({ message: 'Resume uploaded and analyzed successfully', resume: { id: resume._id, atsScore, skills, experience, education, keywords, suggestions } });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-resume', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.userId });
    if (!resume) return res.status(404).json({ message: 'No resume found' });
    res.json({ id: resume._id, fileName: resume.fileName, atsScore: resume.atsScore, skills: resume.skills, experience: resume.experience, education: resume.education, keywords: resume.keywords, suggestions: resume.suggestions, uploadedAt: resume.uploadedAt });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/my-resume', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ userId: req.userId });
    if (!resume) return res.status(404).json({ message: 'No resume found' });
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
