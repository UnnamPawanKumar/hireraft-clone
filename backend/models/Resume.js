const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  extractedText: { type: String, required: true },
  atsScore: { type: Number, default: 0 },
  keywords: [{ name: String, found: Boolean, count: Number }],
  suggestions: [String],
  skills: [String],
  experience: String,
  education: String,
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Resume', resumeSchema);
