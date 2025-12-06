const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const { generateInterviewQuestions, evaluateAnswer } = require('../../ai-services/groq/interviewQuestions');

// All routes require authentication
router.use(auth);

// Helper function to extract job title from resume
function extractJobTitleFromResume(resume) {
  // First, try to get from suggested job titles in analysis
  if (resume?.analysis?.suggestedJobTitles && resume.analysis.suggestedJobTitles.length > 0) {
    return resume.analysis.suggestedJobTitles[0]; // Use the first suggested job title
  }

  // If no suggested job titles, try to extract from resume text
  if (resume?.extractedText) {
    const text = resume.extractedText;
    
    // Common patterns for job titles in resumes
    const jobTitlePatterns = [
      /(?:position|role|title|job):\s*([^\n]+)/i,
      /(?:current|present|recent)\s+(?:position|role|title|job):\s*([^\n]+)/i,
      /(?:worked as|served as|acting as)\s+([^\n,]+)/i,
      /(?:data analyst|software developer|data scientist|business analyst|product manager|project manager|engineer|developer|analyst|manager|designer|consultant)/i
    ];

    for (const pattern of jobTitlePatterns) {
      const match = text.match(pattern);
      if (match) {
        let title = match[1] || match[0];
        // Clean up the title more aggressively
        title = title.trim()
          .split(/[:;]/)[0]  // Stop at colons or semicolons
          .split(/[,\n]/)[0]  // Stop at commas or newlines
          .replace(/\s+(at|with|utilizing|using|support).*$/i, '')  // Remove description parts
          .trim();
        
        // Limit length
        if (title.length > 50) {
          title = title.substring(0, 47) + '...';
        }
        
        if (title.length > 2 && title.length <= 50) {
          return title;
        }
      }
    }

    // Try to find common job titles in the text
    const commonTitles = [
      'Data Analyst', 'Data Scientist', 'Business Analyst', 'Software Developer', 
      'Software Engineer', 'Web Developer', 'Frontend Developer', 'Backend Developer',
      'Full Stack Developer', 'Product Manager', 'Project Manager', 'Data Engineer',
      'Machine Learning Engineer', 'DevOps Engineer', 'UI/UX Designer', 'Graphic Designer',
      'Marketing Manager', 'Sales Manager', 'Financial Analyst', 'Accountant'
    ];

    for (const title of commonTitles) {
      if (text.toLowerCase().includes(title.toLowerCase())) {
        return title;
      }
    }
  }

  return null;
}

// @route   POST /api/interviews/start
// @desc    Start a new interview session
// @access  Private
router.post('/start', async (req, res) => {
  try {
    const { jobTitle, company, numQuestions = 5, difficulty = 'medium' } = req.body;

    // Get user's latest resume for context
    const latestResume = await Resume.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    const resumeText = latestResume?.extractedText || 'No resume available';

    // Extract job title from resume if not provided
    let finalJobTitle = jobTitle;
    if (!finalJobTitle && latestResume) {
      finalJobTitle = extractJobTitleFromResume(latestResume);
    }

    // Fallback to default if still no job title found
    if (!finalJobTitle) {
      finalJobTitle = 'Software Developer';
    }

    // Validate numQuestions
    const validNumQuestions = [3, 5, 7, 10].includes(parseInt(numQuestions)) 
      ? parseInt(numQuestions) 
      : 5;

    // Validate difficulty
    const validDifficulty = ['easy', 'medium', 'hard'].includes(difficulty) 
      ? difficulty 
      : 'medium';

    // Generate interview questions
    let questions = await generateInterviewQuestions(finalJobTitle, resumeText, validNumQuestions, validDifficulty);

    // Clean and filter questions to remove any prompt text or invalid questions
    questions = questions
      .map(q => {
        // Remove any leading/trailing whitespace
        let cleaned = q.trim();
        // Remove common prompt prefixes
        cleaned = cleaned.replace(/^(here are|these are|below are|the following|questions?:)\s*/i, '');
        // Remove colons at the end of prompt-like text
        cleaned = cleaned.replace(/:\s*$/, '');
        return cleaned;
      })
      .filter(q => {
        // Filter out prompt-like text
        const qLower = q.toLowerCase();
        const isPromptText = 
          qLower.includes('here are') ||
          qLower.includes('these are') ||
          qLower.includes('below are') ||
          qLower.includes('the following') ||
          qLower.includes('candidate\'s resume') ||
          qLower.includes('based on the candidate') ||
          qLower.includes('based on your resume') ||
          qLower.includes('generate') ||
          qLower.includes('return only') ||
          qLower.startsWith('questions for') ||
          qLower.includes('interview questions for') ||
          (qLower.includes('position') && !q.includes('?') && q.length < 100); // Short text with "position" but no question mark
        
        return q.length > 10 && // Must be substantial
               q.includes('?') && // Must be a question
               !isPromptText;
      })
      .slice(0, 5); // Ensure max 5 questions

    // If we don't have enough valid questions, use defaults
    if (questions.length < 3) {
      const getDefaultQuestions = (title) => [
        `Tell me about yourself and why you're interested in the ${title} position.`,
        'What are your greatest strengths?',
        'Describe a challenging situation you faced and how you handled it.',
        'Where do you see yourself in 5 years?',
        'Why should we hire you for this position?'
      ];
      questions = getDefaultQuestions(finalJobTitle).slice(0, 5);
    }

    // Create interview session
    const interview = await Interview.create({
      userId: req.user._id,
      jobTitle: finalJobTitle,
      company: company || 'General',
      difficulty: validDifficulty,
      questions: questions.map(q => ({ question: q })),
      status: 'in-progress'
    });

    res.status(201).json({
      message: 'Interview session started',
      interview
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/interviews/:id/answer
// @desc    Submit answer to a question
// @access  Private
router.post('/:id/answer', async (req, res) => {
  try {
    const { questionIndex, answer } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (questionIndex >= interview.questions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }

    const question = interview.questions[questionIndex];

    // Evaluate answer with AI
    const evaluation = await evaluateAnswer(question.question, answer);

    // Update question with answer and feedback
    question.answer = answer;
    question.feedback = evaluation.feedback;
    question.score = evaluation.score || 70;

    await interview.save();

    res.json({
      message: 'Answer submitted successfully',
      evaluation,
      interview
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/interviews/:id/complete
// @desc    Complete interview session
// @access  Private
router.post('/:id/complete', async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    // Calculate overall score
    const answeredQuestions = interview.questions.filter(q => q.answer);
    const totalScore = answeredQuestions.reduce((sum, q) => sum + (q.score || 0), 0);
    const averageScore = answeredQuestions.length > 0 ? Math.round(totalScore / answeredQuestions.length) : 0;

    interview.overallScore = averageScore;
    interview.status = 'completed';
    interview.completedAt = new Date();

    // Generate overall feedback
    const strengths = answeredQuestions
      .filter(q => q.score >= 80)
      .map(q => q.question.substring(0, 50) + '...');
    
    const improvements = answeredQuestions
      .filter(q => q.score < 70)
      .map(q => q.question.substring(0, 50) + '...');

    interview.feedback = {
      strengths,
      improvements,
      recommendations: `Your overall performance was ${averageScore >= 80 ? 'excellent' : averageScore >= 60 ? 'good' : 'needs improvement'}. Keep practicing!`
    };

    await interview.save();

    res.json({
      message: 'Interview completed successfully',
      interview
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/interviews
// @desc    Get user's interview history
// @access  Private
router.get('/', async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

