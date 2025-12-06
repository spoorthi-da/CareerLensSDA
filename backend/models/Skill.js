const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['technical', 'soft', 'domain', 'language', 'tool'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  marketDemand: {
    type: String,
    enum: ['low', 'medium', 'high', 'very-high'],
    default: 'medium'
  },
  averageSalary: {
    type: Number,
    default: 0
  },
  learningResources: [{
    title: String,
    type: {
      type: String,
      enum: ['course', 'tutorial', 'article', 'video', 'book']
    },
    url: String,
    duration: String,
    difficulty: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Skill', skillSchema);

