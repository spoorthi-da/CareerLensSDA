// controllers/resumeController.js
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse'); // npm i pdf-parse
const Groq = require('groq-sdk'); // npm i groq-sdk
const Resume = require('../models/Resume');
const Skill = require('../models/Skill');

// Initialize Groq AI (very fast, free tier)
if (!process.env.GROQ_API_KEY) {
  console.warn('⚠️  WARNING: GROQ_API_KEY is not set in environment variables!');
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// configurable via env - using llama-3.1-8b-instant as default (fast and reliable)
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant'; // or 'llama-3.3-70b-versatile', 'mixtral-8x7b-32768'
const MAX_RETRIES = parseInt(process.env.GROQ_MAX_RETRIES || '3', 10);
const RETRY_BASE_MS = parseInt(process.env.GROQ_RETRY_BASE_MS || '1000', 10); // base delay

// basic sleep helper
function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

// Helper: call Groq with retry on rate limits
async function callGroqWithRetry(systemPrompt, userPrompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set in environment variables');
  }

  let lastErr = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      console.log(`Calling Groq API with model: ${GROQ_MODEL}`);
      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model: GROQ_MODEL,
        temperature: 0.7,
        max_tokens: 1500
      });
      
      const content = completion.choices[0]?.message?.content || '';
      console.log('Groq API response received, length:', content.length);
      return content;
    } catch (err) {
      lastErr = err;
      console.error(`Groq API attempt ${attempt + 1} failed:`, err.message);
      
      // Check for rate limit errors (429 or quota exceeded)
      const status = err?.status || err?.response?.status || err?.statusCode;
      const errorMessage = err?.message || err?.error?.message || '';
      
      if (status === 429 || errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        // exponential backoff
        const delay = RETRY_BASE_MS * Math.pow(2, attempt);
        console.warn(`Groq rate limit (429). Retry ${attempt + 1}/${MAX_RETRIES} after ${delay}ms`);
        await sleep(delay);
        continue;
      }
      // not a rate-limit error -> rethrow immediately
      throw err;
    }
  }

  // If we reach here, all retries failed
  throw lastErr;
}

// Extract text from pdf file path (returns string)
async function extractTextFromPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  // pdf-parse returns text in data.text
  return data.text || '';
}

// Parse AI analysis text into structured format
function parseAnalysisResponse(aiText, resumeText = '') {
  const analysis = {
    overallScore: 0,
    strengths: [],
    weaknesses: [],
    suggestions: [],
    detectedSkills: [],
    missingSkills: [],
    suggestedJobTitles: [],
    aiFeedback: aiText,
    analyzedAt: new Date()
  };

  // Extract score (look for patterns like "Score: 75" or "75/100")
  const scoreMatch = aiText.match(/(?:overall\s+)?score:?\s*(\d+)/i) || 
                    aiText.match(/(\d+)\s*\/\s*100/i) ||
                    aiText.match(/(\d+)%/i) ||
                    aiText.match(/score\s+of\s+(\d+)/i);
  
  let extractedScore = 0;
  if (scoreMatch) {
    extractedScore = parseInt(scoreMatch[1]);
  }
  
  // Calculate score based on resume content if not found or if score is 0
  if (extractedScore === 0 && resumeText && resumeText.length > 100) {
    // Calculate approximate score based on resume content
    let calculatedScore = 50; // Base score for any valid resume
    
    // Add points for different sections
    const hasContact = /(email|phone|contact|address)/i.test(resumeText);
    const hasEducation = /(education|university|college|degree|bachelor|master|phd)/i.test(resumeText);
    const hasSkills = /(skills|proficient|experienced|knowledge|expertise)/i.test(resumeText);
    const hasExperience = /(experience|work|employment|intern|project|position)/i.test(resumeText);
    const hasAchievements = /(achievement|award|certification|certified|accomplishment|result)/i.test(resumeText);
    
    if (hasContact) calculatedScore += 5;
    if (hasEducation) calculatedScore += 10;
    if (hasSkills) calculatedScore += 15;
    if (hasExperience) calculatedScore += 15;
    if (hasAchievements) calculatedScore += 10;
    
    // Check for technical skills (adds quality points)
    const techSkills = /(python|java|javascript|sql|react|node|aws|docker|kubernetes|machine learning|data science|power bi|excel|tableau)/i.test(resumeText);
    if (techSkills) calculatedScore += 5;
    
    // Ensure score is reasonable (50-85 for typical resumes)
    calculatedScore = Math.min(85, Math.max(50, calculatedScore));
    extractedScore = calculatedScore;
  }
  
  analysis.overallScore = Math.min(100, Math.max(0, extractedScore));

  // Extract summary
  const summaryMatch = aiText.match(/(?:summary:?)(.*?)(?:(?:top\s*5|improvements?:|suggested|estimated|detailed feedback)|$)/is);
  if (summaryMatch) {
    const summary = summaryMatch[1].trim();
    if (summary.length > 0) {
      analysis.aiFeedback = summary + '\n\n' + (analysis.aiFeedback || '');
    }
  }

  // Extract improvements
  const improvementsMatch = aiText.match(/(?:top\s*5\s*improvements?:|improvements?:|areas?\s+for\s+improvement)(.*?)(?:(?:suggested|estimated|detailed feedback|job titles?)|$)/is);
  if (improvementsMatch) {
    analysis.weaknesses = extractListItems(improvementsMatch[1]);
  }

  // Extract detailed feedback
  const detailedFeedbackMatch = aiText.match(/(?:detailed\s+feedback:?)(.*?)$/is);
  if (detailedFeedbackMatch) {
    analysis.aiFeedback = detailedFeedbackMatch[1].trim();
  }
  
  // Extract suggestions from detailed feedback if not found separately
  if (!analysis.suggestions || analysis.suggestions.length === 0) {
    const suggestionsMatch = aiText.match(/(?:recommendations?:|suggestions?:)(.*?)(?:(?:detected skills|missing skills|detailed feedback)|$)/is);
    if (suggestionsMatch) {
      analysis.suggestions = extractListItems(suggestionsMatch[1]);
    }
  }

  // Extract detected skills
  const detectedSkillsMatch = aiText.match(/(?:detected skills?:|skills found?:|technical skills?:)(.*?)(?:(?:missing skills?:|suggestions?:|recommendations?:)|$)/is);
  if (detectedSkillsMatch) {
    analysis.detectedSkills = extractListItems(detectedSkillsMatch[1]);
  }

  // Extract missing skills
  const missingSkillsMatch = aiText.match(/(?:missing skills?:|skills to learn?:|recommended skills?:)(.*?)(?:(?:detailed feedback|suggestions?:|recommendations?:|suggested job|job titles?)|$)/is);
  if (missingSkillsMatch) {
    analysis.missingSkills = extractListItems(missingSkillsMatch[1]);
  }

  // Extract suggested job titles
  const jobTitlesMatch = aiText.match(/(?:suggested job titles?:|job titles?:|roles?:|recommended positions?:|suitable roles?:)(.*?)(?:(?:estimated seniority|seniority level|detailed feedback|suggestions?:|recommendations?:)|$)/is);
  if (jobTitlesMatch) {
    analysis.suggestedJobTitles = extractListItems(jobTitlesMatch[1], true); // true = isJobTitle
  }

  // If no job titles found in structured format, try to extract from the full text
  if (analysis.suggestedJobTitles.length === 0) {
    // Look for common job title patterns in the text
    const jobTitlePatterns = [
      /(?:job titles?:|roles?:|positions?:)\s*([^:]+?)(?:\n|$)/i,
      /(?:4\)|4\.)\s*suggested job titles?\/roles?\s*([^5]+?)(?:\n|5\)|5\.)/is
    ];
    
    for (const pattern of jobTitlePatterns) {
      const match = aiText.match(pattern);
      if (match) {
        analysis.suggestedJobTitles = extractListItems(match[1]);
        if (analysis.suggestedJobTitles.length > 0) break;
      }
    }
  }

  return analysis;
}

// Extract list items from text
function extractListItems(text, isJobTitle = false) {
  if (!text) return [];
  
  // Match bullet points, numbered lists, or dash-separated items
  const items = text
    .split(/\n/)
    .map(line => line.trim())
    .filter(line => {
      // Match lines that start with -, *, •, or numbers
      return /^[-*•\d.]/.test(line) || (line.length > 10 && !line.match(/^[A-Z\s]+$/));
    })
    .map(line => {
      // Remove bullet markers and numbers
      let cleaned = line.replace(/^[-*•\d.\s)]+/, '').trim();
      
      // For job titles, clean more aggressively
      if (isJobTitle) {
        // Stop at colons, periods, or dashes that indicate description
        cleaned = cleaned.split(/[:;]/)[0].trim();
        // Remove common suffixes like "at Company" or "with X years"
        cleaned = cleaned.replace(/\s+(at|with|utilizing|using).*$/i, '').trim();
        // Limit length for job titles (max 50 chars)
        if (cleaned.length > 50) {
          cleaned = cleaned.substring(0, 47) + '...';
        }
      }
      
      return cleaned;
    })
    .filter(item => {
      if (isJobTitle) {
        // Job titles should be shorter and not contain certain words
        return item.length > 2 && item.length <= 50 && 
               !item.toLowerCase().includes('utilizing') &&
               !item.toLowerCase().includes('using') &&
               !item.toLowerCase().includes('support');
      }
      return item.length > 0 && item.length < 200;
    });
  
  return items.length > 0 ? items : [];
}

// Extract skills from text (simple keyword extraction)
function extractSkillsFromText(text) {
  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'React', 'Node.js', 'Angular', 'Vue',
    'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Docker', 'Kubernetes', 'Git',
    'HTML', 'CSS', 'TypeScript', 'Express', 'Django', 'Flask', 'Spring', 'REST API',
    'Machine Learning', 'Data Science', 'AI', 'TensorFlow', 'PyTorch', 'Pandas',
    'Agile', 'Scrum', 'Project Management', 'Leadership', 'Communication', 'Teamwork'
  ];

  const foundSkills = [];
  const lowerText = text.toLowerCase();

  commonSkills.forEach(skill => {
    if (lowerText.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  });

  return foundSkills;
}

// Save or update skills in database
async function saveSkills(skillNames, category = 'technical') {
  if (!skillNames || skillNames.length === 0) return;

  for (const skillName of skillNames) {
    try {
      await Skill.findOneAndUpdate(
        { name: skillName.trim() },
        {
          name: skillName.trim(),
          category: category,
          marketDemand: 'medium'
        },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`Error saving skill ${skillName}:`, error.message);
    }
  }
}

// Controller: upload resume and analyze
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No resume uploaded' });

    const filePath = req.file.path;
    // Extract text
    const text = await extractTextFromPDF(filePath);

    if (!text || text.trim().length < 20) {
      return res.status(400).json({ error: 'Unable to extract readable text from PDF. Please use a text PDF.' });
    }

    // Build prompts for resume analysis with explicit scoring
    const systemPrompt = 'You are an expert resume reviewer and career counselor. Provide fair, constructive feedback with accurate scoring.';
    const userPrompt = `Analyze the following resume and provide a comprehensive review with a score.

IMPORTANT SCORING GUIDELINES:
- Score 0-100 based on resume quality
- Basic resume with education and skills: 50-60
- Good resume with experience/projects: 65-80
- Excellent resume with achievements: 80-95
- Only score below 50 for major issues (unreadable, very incomplete)

SCORING CRITERIA (Total 100 points):
- Contact Information & Format: 10 points
- Education: 15 points
- Skills Section: 20 points
- Experience/Projects: 25 points
- Achievements: 15 points
- Overall Presentation: 15 points

Resume Text:
${text}

Provide your analysis in this format:

OVERALL SCORE: [Score out of 100 - be fair and encouraging]

SUMMARY:
[2-3 sentence summary of the candidate's background and strengths]

TOP 5 IMPROVEMENTS:
- [Improvement 1]
- [Improvement 2]
- [Improvement 3]
- [Improvement 4]
- [Improvement 5]

SUGGESTED JOB TITLES/ROLES:
- [Job Title 1]
- [Job Title 2]
- [Job Title 3]
- [Job Title 4]
- [Job Title 5]

ESTIMATED SENIORITY LEVEL: [entry/mid/senior]

DETAILED FEEDBACK:
[Comprehensive 3-4 paragraph analysis covering:
- Overall assessment
- Key strengths (what the candidate does well)
- Areas for improvement
- Specific recommendations
- Career guidance]`;

    // Call Groq API with retries
    let aiText;
    try {
      aiText = await callGroqWithRetry(systemPrompt, userPrompt);
    } catch (err) {
      console.error('Groq API error:', err);
      const status = err?.status || err?.response?.status || err?.statusCode;
      const errorMessage = err?.message || err?.error?.message || JSON.stringify(err);
      
      // Log full error for debugging
      console.error('Full error details:', {
        status,
        message: errorMessage,
        error: err
      });
      
      if (status === 429 || errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        return res.status(429).json({
          error: 'Groq API rate limit exceeded. Please try again later or check your API quota.',
          message: 'Groq API rate limit exceeded. Please try again later or check your API quota.'
        });
      }
      
      if (status === 401 || status === 403 || errorMessage.includes('API key') || errorMessage.includes('authentication') || errorMessage.includes('Unauthorized')) {
        return res.status(400).json({
          error: 'Invalid Groq API key. Please check your GROQ_API_KEY in environment variables.',
          message: 'Invalid Groq API key. Please check your GROQ_API_KEY in environment variables.'
        });
      }
      
      if (status === 400 || errorMessage.includes('model') || errorMessage.includes('decommissioned')) {
        return res.status(400).json({
          error: `Groq API error: ${errorMessage}. Please check your GROQ_MODEL setting.`,
          message: `Groq API error: ${errorMessage}. Please check your GROQ_MODEL setting.`
        });
      }
      
      return res.status(500).json({ 
        error: `AI analysis failed: ${errorMessage}`,
        message: `AI analysis failed: ${errorMessage}`
      });
    }

    // Parse AI response into structured format
    const parsedAnalysis = parseAnalysisResponse(aiText, text);
    
    // Extract skills from both detected skills and resume text
    const allDetectedSkills = [
      ...parsedAnalysis.detectedSkills,
      ...extractSkillsFromText(text)
    ];
    const uniqueSkills = [...new Set(allDetectedSkills.map(s => s.trim()))].filter(s => s.length > 0);

    // Save skills to database
    if (uniqueSkills.length > 0) {
      await saveSkills(uniqueSkills, 'technical');
    }

    // Determine file type
    const fileExt = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const fileType = ['pdf', 'doc', 'docx'].includes(fileExt) ? fileExt : 'pdf';

    // Save resume to database
    const savedResume = await Resume.create({
      userId: req.user._id,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileType: fileType,
      extractedText: text,
      analysis: parsedAnalysis
    });

    // Respond with saved resume data
    return res.status(200).json({
      message: 'Resume analyzed successfully',
      resume: {
        _id: savedResume._id,
        fileName: savedResume.fileName,
        analysis: savedResume.analysis
      },
      analysis: aiText
    });
  } catch (err) {
    console.error('uploadResume error:', err);
    console.error('Error stack:', err.stack);
    return res.status(500).json({ 
      error: 'Internal server error: ' + (err.message || 'Unknown error'),
      message: 'Internal server error: ' + (err.message || 'Unknown error')
    });
  } finally {
    // optionally remove uploaded file after processing:
    // if (req.file && req.file.path) fs.unlinkSync(req.file.path);
  }
};

// Get all resumes for the authenticated user
exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('fileName fileType analysis createdAt');
    
    return res.status(200).json(resumes);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch resumes' });
  }
};

// Get single resume by ID
exports.getResume = async (req, res) => {
  try {
    const id = req.params.id;
    
    const resume = await Resume.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    return res.status(200).json(resume);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch resume' });
  }
};

// Reanalyze endpoint example (reanalyze stored resume)
exports.reanalyzeResume = async (req, res) => {
  try {
    const id = req.params.id;
    // TODO: fetch resume text from DB by id then reuse the analysis flow above
    return res.status(200).json({ message: 'Reanalysis started (not implemented in sample)' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to reanalyze' });
  }
};