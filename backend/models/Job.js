const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  skills: [{ type: String, required: true }],
  experience: { type: String, required: true },
  location: { type: String, required: true },
  salary: String,
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicants: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    matchScore: Number,
    appliedAt: { type: Date, default: Date.now }
  }],
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
