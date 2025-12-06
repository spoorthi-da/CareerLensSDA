const openai = require('./client');

/**
 * Generate interview questions based on job title and resume
 * @param {string} jobTitle - The job title/position
 * @param {string} resumeText - Extracted resume text
 * @param {number} numQuestions - Number of questions to generate
 * @returns {Promise<Array>} Array of interview questions
 */
const generateInterviewQuestions = async (jobTitle, resumeText, numQuestions = 5) => {
  try {
    const prompt = `Generate ${numQuestions} relevant interview questions for a ${jobTitle} position.

CANDIDATE'S RESUME:
${resumeText}

Please generate a mix of:
- Technical questions (if applicable)
- Behavioral questions
- Role-specific questions
- Problem-solving questions

Return ONLY a JSON array of questions, like this:
[
  "Question 1?",
  "Question 2?",
  "Question 3?"
]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer. Generate relevant, challenging but fair interview questions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 800
    });

    const content = response.choices[0].message.content;
    
    // Try to parse JSON
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      // Try to extract JSON array if it's embedded in text
      const jsonMatch = cleanedContent.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      const questions = JSON.parse(cleanedContent);
      if (Array.isArray(questions) && questions.length > 0) {
        // Filter out any prompt-like text or non-question content
        return questions
          .filter(q => {
            const qLower = q.toLowerCase();
            // Exclude lines that look like prompts or instructions
            return !qLower.includes('here are') && 
                   !qLower.includes('generate') &&
                   !qLower.includes('candidate') &&
                   !qLower.includes('resume') &&
                   q.length > 10 && // Must be a real question
                   q.includes('?'); // Must end with question mark
          })
          .slice(0, numQuestions);
      }
      throw new Error('Not a valid array');
    } catch (e) {
      // If not JSON, split by newlines and extract questions
      const lines = content
        .split('\n')
        .map(line => line.trim())
        .filter(line => {
          // Filter out prompt text and extract only questions
          const lineLower = line.toLowerCase();
          return line.length > 10 && 
                 line.includes('?') && // Must be a question
                 !lineLower.includes('here are') &&
                 !lineLower.includes('generate') &&
                 !lineLower.includes('candidate') &&
                 !lineLower.includes('resume') &&
                 !lineLower.startsWith('return only');
        })
        .map(line => {
          // Clean up question markers
          return line.replace(/^[-*•\d.\s)]+/, '').trim();
        })
        .filter(q => q.length > 0);
      
      return lines.slice(0, numQuestions).length > 0 
        ? lines.slice(0, numQuestions) 
        : getDefaultQuestions(jobTitle);
    }
  } catch (error) {
    console.error('OpenAI API Error:', error);
    // Return default questions if API fails
    return getDefaultQuestions(jobTitle);
  }
};

/**
 * Evaluate interview answer
 * @param {string} question - The interview question
 * @param {string} answer - The candidate's answer
 * @returns {Promise<Object>} Evaluation with score and feedback
 */
const evaluateAnswer = async (question, answer) => {
  try {
    const prompt = `Evaluate the following interview answer:

QUESTION: ${question}

ANSWER: ${answer}

Provide feedback and score (0-100) in JSON format:
{
  "score": 75,
  "feedback": "Your answer demonstrates good understanding but could include more specific examples.",
  "strengths": ["Good structure", "Relevant points"],
  "improvements": ["Add specific examples", "Show impact with numbers"]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer evaluating candidate responses. Be constructive and fair.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    
    try {
      return JSON.parse(content);
    } catch (e) {
      return {
        score: 70,
        feedback: content,
        strengths: [],
        improvements: []
      };
    }
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return {
      score: 70,
      feedback: 'Unable to generate AI feedback at this time.',
      strengths: [],
      improvements: []
    };
  }
};

/**
 * Get default questions if API fails
 */
const getDefaultQuestions = (jobTitle) => {
  return [
    `Tell me about yourself and why you're interested in the ${jobTitle} position.`,
    'What are your greatest strengths?',
    'Describe a challenging situation you faced and how you handled it.',
    'Where do you see yourself in 5 years?',
    'Why should we hire you for this position?'
  ];
};

module.exports = { generateInterviewQuestions, evaluateAnswer };

