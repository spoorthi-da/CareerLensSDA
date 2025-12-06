const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'doc', 'docx'],
    required: true
  },
  extractedText: {
    type: String,
    default: ''
  },
  analysis: {
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    detectedSkills: [String],
    missingSkills: [String],
    suggestedJobTitles: [String],
    aiFeedback: String,
    analyzedAt: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Resume', resumeSchema);

