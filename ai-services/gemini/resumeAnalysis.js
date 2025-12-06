const model = require('./client');
const resumeAnalysisPrompt = require('../prompts/resumeAnalysis');

/**
 * Analyze resume using Google Gemini
 * @param {string} resumeText - Extracted text from resume
 * @returns {Promise<Object>} Analysis results
 */
const analyzeResume = async (resumeText) => {
  try {
    const prompt = resumeAnalysisPrompt(resumeText);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const analysisText = response.text();
    
    return parseAnalysisResponse(analysisText);
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error('Failed to analyze resume: ' + error.message);
  }
};

/**
 * Parse Gemini response into structured format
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
  if (!text) return [];
  
  // Match bullet points, numbered lists, or dash-separated items
  const items = text
    .split(/\n/)
    .map(line => line.trim())
    .filter(line => {
      // Match lines that start with -, *, •, or numbers
      return /^[-*•\d.]/.test(line) || line.length > 10;
    })
    .map(line => {
      // Remove bullet markers
      return line.replace(/^[-*•\d.\s]+/, '').trim();
    })
    .filter(item => item.length > 0);
  
  return items.length > 0 ? items : [text.trim()];
};

module.exports = { analyzeResume };

