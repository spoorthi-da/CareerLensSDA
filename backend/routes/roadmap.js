const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Resume = require('../models/Resume');
const { generateRoadmap } = require('../../ai-services/groq/roadmap');

// All routes require authentication
router.use(auth);

// Helper function to extract job title from resume
function extractJobTitleFromResume(resume) {
  // First, try to get from suggested job titles in analysis
  if (resume?.analysis?.suggestedJobTitles && resume.analysis.suggestedJobTitles.length > 0) {
    return resume.analysis.suggestedJobTitles[0];
  }

  // If no suggested job titles, try to extract from resume text
  if (resume?.extractedText) {
    const text = resume.extractedText;
    
    // Common patterns for job titles in resumes
    const jobTitlePatterns = [
      /(?:position|role|title|job):\s*([^\n]+)/i,
      /(?:current|present|recent)\s+(?:position|role|title|job):\s*([^\n]+)/i,
      /(?:worked as|served as|acting as)\s+([^\n,]+)/i
    ];

    for (const pattern of jobTitlePatterns) {
      const match = text.match(pattern);
      if (match) {
        let title = match[1] || match[0];
        title = title.trim()
          .split(/[:;]/)[0]
          .split(/[,\n]/)[0]
          .replace(/\s+(at|with|utilizing|using|support).*$/i, '')
          .trim();
        
        if (title.length > 2 && title.length <= 50) {
          return title;
        }
      }
    }

    // Try to find common job titles in the text
    const commonTitles = [
      'Data Analyst', 'Data Scientist', 'Business Analyst', 'Software Developer', 
      'Software Engineer', 'Web Developer', 'Frontend Developer', 'Backend Developer',
      'Full Stack Developer', 'Product Manager', 'Project Manager', 'Data Engineer'
    ];

    for (const title of commonTitles) {
      if (text.toLowerCase().includes(title.toLowerCase())) {
        return title;
      }
    }
  }

  return null;
}

// @route   GET /api/roadmap
// @desc    Get career roadmap based on user's resume
// @access  Private
router.get('/', async (req, res) => {
  try {
    // Get user's latest resume
    const latestResume = await Resume.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    if (!latestResume) {
      return res.status(404).json({ 
        message: 'No resume found. Please upload a resume first to get a personalized roadmap.' 
      });
    }

    // Extract job title from resume
    const jobTitle = extractJobTitleFromResume(latestResume);
    
    if (!jobTitle) {
      return res.status(400).json({ 
        message: 'Could not determine job title from resume. Please ensure your resume includes your target role.' 
      });
    }

    // Generate roadmap
    const roadmap = await generateRoadmap(jobTitle, latestResume.extractedText);

    res.json({
      message: 'Roadmap generated successfully',
      roadmap
    });
  } catch (error) {
    console.error('Roadmap generation error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate roadmap' });
  }
});

// @route   GET /api/roadmap/:jobTitle
// @desc    Get career roadmap for a specific job title
// @access  Private
router.get('/:jobTitle', async (req, res) => {
  try {
    const { jobTitle } = req.params;
    
    // Get user's latest resume for context (optional)
    const latestResume = await Resume.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    const resumeText = latestResume?.extractedText || '';

    // Generate roadmap
    const roadmap = await generateRoadmap(jobTitle, resumeText);

    res.json({
      message: 'Roadmap generated successfully',
      roadmap
    });
  } catch (error) {
    console.error('Roadmap generation error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate roadmap' });
  }
});

module.exports = router;

