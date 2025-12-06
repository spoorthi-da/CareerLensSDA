const groq = require('./client');
const resumeAnalysisPrompt = require('../prompts/resumeAnalysis');

/**
 * Analyze resume using Groq (very fast, free tier)
 * @param {string} resumeText - Extracted text from resume
 * @returns {Promise<Object>} Analysis results
 */
const analyzeResume = async (resumeText) => {
  try {
    const prompt = resumeAnalysisPrompt(resumeText);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert career counselor and resume reviewer. You provide fair, encouraging, and constructive feedback. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.5,
      max_tokens: 2000
    });

    const analysisText = completion.choices[0]?.message?.content || '';
    return parseAnalysisResponse(analysisText, resumeText);
  } catch (error) {
    console.error('Groq API Error:', error);
    throw new Error('Failed to analyze resume: ' + error.message);
  }
};

/**
 * Parse response into structured format
 */
const parseAnalysisResponse = (responseText, originalResumeText = '') => {
  try {
    // Clean up the response - remove markdown code blocks if present
    let cleanedContent = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to extract JSON object if it's embedded in text
    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanedContent = jsonMatch[0];
    }

    if (cleanedContent.startsWith('{')) {
      const parsed = JSON.parse(cleanedContent);
      
      // Ensure score is reasonable (at least 40 for any valid resume)
      let score = parseInt(parsed.overallScore) || 0;
      if (score < 40 && originalResumeText.length > 200) {
        // Resume has substantial content, give fair minimum score
        score = Math.max(50, score + 25);
      }
      
      return {
        overallScore: Math.min(100, Math.max(0, score)),
        suggestedJobTitles: Array.isArray(parsed.suggestedJobTitles) ? parsed.suggestedJobTitles : extractJobTitles(originalResumeText),
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        detectedSkills: Array.isArray(parsed.detectedSkills) ? parsed.detectedSkills : [],
        missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
        aiFeedback: parsed.aiFeedback || ''
      };
    }

    // Fallback parsing for non-JSON response
    return parseTextResponse(responseText, originalResumeText);
  } catch (error) {
    console.error('Error parsing JSON response:', error);
    return parseTextResponse(responseText, originalResumeText);
  }
};

/**
 * Fallback text-based parsing
 */
const parseTextResponse = (responseText, originalResumeText = '') => {
  const analysis = {
    overallScore: 60, // Default fair score
    suggestedJobTitles: extractJobTitles(originalResumeText),
    strengths: [],
    weaknesses: [],
    suggestions: [],
    detectedSkills: [],
    missingSkills: [],
    aiFeedback: responseText
  };

  // Extract score
  const scoreMatch = responseText.match(/(?:score|rating):?\s*(\d+)/i) || 
                    responseText.match(/(\d+)\s*\/\s*100/i) ||
                    responseText.match(/(\d+)\s*(?:out of|\/)\s*100/i);
  if (scoreMatch) {
    let score = parseInt(scoreMatch[1]);
    // Ensure fair minimum score for valid resumes
    if (score < 40 && originalResumeText.length > 200) {
      score = Math.max(50, score + 20);
    }
    analysis.overallScore = Math.min(100, Math.max(0, score));
  }

  // Extract sections
  const strengthsMatch = responseText.match(/(?:strengths?:|positive)(.*?)(?:(?:weaknesses?:|improvements?:|areas)|$)/is);
  if (strengthsMatch) {
    analysis.strengths = extractListItems(strengthsMatch[1]);
  }

  const weaknessesMatch = responseText.match(/(?:weaknesses?:|improvements?:|areas for improvement)(.*?)(?:(?:suggestions?:|recommendations?:)|$)/is);
  if (weaknessesMatch) {
    analysis.weaknesses = extractListItems(weaknessesMatch[1]);
  }

  const suggestionsMatch = responseText.match(/(?:suggestions?:|recommendations?:)(.*?)(?:(?:skills?:|$))/is);
  if (suggestionsMatch) {
    analysis.suggestions = extractListItems(suggestionsMatch[1]);
  }

  const skillsMatch = responseText.match(/(?:detected skills?:|skills found:)(.*?)(?:(?:missing|$))/is);
  if (skillsMatch) {
    analysis.detectedSkills = extractListItems(skillsMatch[1]);
  }

  return analysis;
};

/**
 * Extract job titles from resume text
 */
const extractJobTitles = (resumeText) => {
  if (!resumeText) return ['Software Developer'];
  
  const text = resumeText.toLowerCase();
  const titles = [];
  
  const jobTitleMap = {
    'data analyst': ['data analyst', 'data analysis', 'sql', 'excel', 'tableau', 'power bi'],
    'data scientist': ['data scientist', 'machine learning', 'python', 'tensorflow', 'deep learning'],
    'software developer': ['software developer', 'software engineer', 'programming', 'java', 'javascript', 'react'],
    'web developer': ['web developer', 'frontend', 'backend', 'html', 'css', 'node.js'],
    'full stack developer': ['full stack', 'mern', 'mean', 'frontend', 'backend'],
    'mobile developer': ['mobile developer', 'android', 'ios', 'flutter', 'react native'],
    'devops engineer': ['devops', 'docker', 'kubernetes', 'aws', 'ci/cd', 'jenkins'],
    'cloud engineer': ['cloud engineer', 'aws', 'azure', 'gcp', 'cloud computing'],
    'product manager': ['product manager', 'product management', 'agile', 'scrum', 'roadmap'],
    'project manager': ['project manager', 'project management', 'pmp', 'agile'],
    'business analyst': ['business analyst', 'requirements', 'stakeholder', 'documentation'],
    'ui/ux designer': ['ui designer', 'ux designer', 'figma', 'sketch', 'user experience'],
    'qa engineer': ['qa engineer', 'testing', 'automation', 'selenium', 'quality assurance'],
    'cybersecurity analyst': ['cybersecurity', 'security analyst', 'penetration testing', 'network security'],
    'database administrator': ['database administrator', 'dba', 'mysql', 'postgresql', 'mongodb'],
    'network engineer': ['network engineer', 'cisco', 'networking', 'ccna'],
    'system administrator': ['system administrator', 'sysadmin', 'linux', 'windows server'],
    'machine learning engineer': ['machine learning engineer', 'ml engineer', 'ai engineer', 'deep learning'],
  };

  // Score each job title based on keyword matches
  const scores = {};
  for (const [title, keywords] of Object.entries(jobTitleMap)) {
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        score += keyword === title ? 3 : 1;
      }
    }
    if (score > 0) {
      scores[title] = score;
    }
  }

  // Sort by score and get top 3
  const sortedTitles = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([title]) => title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));

  return sortedTitles.length > 0 ? sortedTitles : ['Software Developer', 'Web Developer', 'Data Analyst'];
};

/**
 * Extract list items from text
 */
const extractListItems = (text) => {
  if (!text) return [];
  const items = text
    .split(/\n/)
    .map(line => line.trim())
    .filter(line => /^[-*•\d.]/.test(line) || line.length > 10)
    .map(line => line.replace(/^[-*•\d.\s]+/, '').trim())
    .filter(item => item.length > 0 && item.length < 500);
  return items.length > 0 ? items.slice(0, 10) : [];
};

module.exports = { analyzeResume };
