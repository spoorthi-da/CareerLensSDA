const openai = require('./client');
const resumeAnalysisPrompt = require('../prompts/resumeAnalysis');

/**
 * Analyze resume using OpenAI
 * @param {string} resumeText - Extracted text from resume
 * @returns {Promise<Object>} Analysis results
 */
const analyzeResume = async (resumeText) => {
  try {
    const prompt = resumeAnalysisPrompt(resumeText);

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert career counselor and resume reviewer with years of experience helping fresh graduates improve their resumes and career prospects.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    const analysisText = response.choices[0].message.content;
    return parseAnalysisResponse(analysisText);
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to analyze resume: ' + error.message);
  }
};

/**
 * Parse OpenAI response into structured format
 */
const parseAnalysisResponse = (responseText) => {
  try {
    // Try to parse as JSON if it's JSON
    if (responseText.trim().startsWith('{')) {
      return JSON.parse(responseText);
    }

    // Otherwise parse from text format
    const analysis = {
      overallScore: 0,
      strengths: [],
      weaknesses: [],
      suggestions: [],
      detectedSkills: [],
      missingSkills: [],
      aiFeedback: responseText
    };

    // Extract score (look for patterns like "Score: 75" or "75/100")
    const scoreMatch = responseText.match(/(?:score|rating):?\s*(\d+)/i) || 
                      responseText.match(/(\d+)\s*\/\s*100/i);
    if (scoreMatch) {
      analysis.overallScore = parseInt(scoreMatch[1]);
    }

    // Extract strengths
    const strengthsMatch = responseText.match(/(?:strengths?:|positive)(.*?)(?:(?:weaknesses?:|improvements?:)|$)/is);
    if (strengthsMatch) {
      analysis.strengths = extractListItems(strengthsMatch[1]);
    }

    // Extract weaknesses
    const weaknessesMatch = responseText.match(/(?:weaknesses?:|improvements?:|areas for improvement)(.*?)(?:(?:suggestions?:|recommendations?:)|$)/is);
    if (weaknessesMatch) {
      analysis.weaknesses = extractListItems(weaknessesMatch[1]);
    }

    // Extract suggestions
    const suggestionsMatch = responseText.match(/(?:suggestions?:|recommendations?:)(.*?)$/is);
    if (suggestionsMatch) {
      analysis.suggestions = extractListItems(suggestionsMatch[1]);
    }

    return analysis;
  } catch (error) {
    return {
      overallScore: 0,
      strengths: [],
      weaknesses: [],
      suggestions: [],
      detectedSkills: [],
      missingSkills: [],
      aiFeedback: responseText
    };
  }
};

/**
 * Extract list items from text
 */
const extractListItems = (text) => {
  const items = [];
  // Match bullet points, numbered lists, or dashes
  const patterns = [
    /[-•*]\s*(.+?)(?=[-•*]|\n\n|$)/g,
    /\d+\.\s*(.+?)(?=\d+\.|\n\n|$)/g,
    /^\s*(.+?)$/gm
  ];

  patterns.forEach(pattern => {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const item = match[1]?.trim();
      if (item && item.length > 10) {
        items.push(item);
      }
    }
  });

  return [...new Set(items)].slice(0, 5); // Return up to 5 unique items
};

module.exports = { analyzeResume };

