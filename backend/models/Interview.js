const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobTitle: {
    type: String,
    required: true
  },
  company: {
    type: String,
    default: 'General'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  questions: [{
    question: String,
    answer: String,
    feedback: String,
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  overallScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  feedback: {
    strengths: [String],
    improvements: [String],
    recommendations: String
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Interview', interviewSchema);

