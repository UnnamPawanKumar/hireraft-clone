const express = require('express');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const { authMiddleware, recruiterOnly, candidateOnly } = require('../middleware/auth');
const JobMatcher = require('../services/jobMatcher');

const router = express.Router();

router.post('/', authMiddleware, recruiterOnly, async (req, res) => {
  try {
    const job = new Job({ ...req.body, recruiterId: req.userId });
    await job.save();
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { search, skill, location, page = 1, limit = 20 } = req.query;
    let query = { status: 'active' };
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { company: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    if (skill) query.skills = { $in: [new RegExp(skill, 'i')] };
    if (location) query.location = { $regex: location, $options: 'i' };
    const jobs = await Job.find(query).sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit).populate('recruiterId', 'name email');
    const total = await Job.countDocuments(query);
    let recommendedJobs = jobs;
    if (req.user.role === 'candidate') {
      const resume = await Resume.findOne({ userId: req.userId });
      if (resume) recommendedJobs = JobMatcher.recommendJobs(resume, jobs);
    }
    res.json({ jobs: recommendedJobs, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiterId', 'name email');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authMiddleware, recruiterOnly, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiterId.toString() !== req.userId) return res.status(403).json({ message: 'Not authorized' });
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authMiddleware, recruiterOnly, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiterId.toString() !== req.userId) return res.status(403).json({ message: 'Not authorized' });
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/apply', authMiddleware, candidateOnly, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const resume = await Resume.findOne({ userId: req.userId });
    if (!resume) return res.status(400).json({ message: 'Please upload your resume first' });
    if (job.applicants.some(a => a.userId.toString() === req.userId)) return res.status(400).json({ message: 'Already applied' });
    const matchScore = JobMatcher.calculateMatchPercentage(resume, job);
    job.applicants.push({ userId: req.userId, resumeId: resume._id, matchScore });
    await job.save();
    res.json({ message: 'Application submitted successfully', matchScore });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/applicants', authMiddleware, recruiterOnly, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('applicants.userId', 'name email').populate('applicants.resumeId');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiterId.toString() !== req.userId) return res.status(403).json({ message: 'Not authorized' });
    res.json(job.applicants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/recruiter/jobs', authMiddleware, recruiterOnly, async (req, res) => {
  try {
    const jobs = await Job.find({ recruiterId: req.userId }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
