const groq = require('./client');

/**
 * Generate interview questions based on job title and resume
 * @param {string} jobTitle - The job title/position
 * @param {string} resumeText - Extracted resume text
 * @param {number} numQuestions - Number of questions to generate
 * @param {string} difficulty - Difficulty level: 'easy', 'medium', or 'hard'
 * @returns {Promise<Array>} Array of interview questions
 */
const generateInterviewQuestions = async (jobTitle, resumeText, numQuestions = 5, difficulty = 'medium') => {
  try {
    const difficultyInstructions = {
      easy: 'Generate beginner-friendly questions suitable for entry-level candidates. Focus on basic concepts, general knowledge, and fundamental skills.',
      medium: 'Generate intermediate-level questions that test practical knowledge and experience. Include scenario-based and technical questions.',
      hard: 'Generate advanced questions for experienced candidates. Include complex problem-solving, system design, architecture, and leadership scenarios.'
    };

    const prompt = `Generate ${numQuestions} relevant interview questions for a ${jobTitle} position.

DIFFICULTY LEVEL: ${difficulty.toUpperCase()}
${difficultyInstructions[difficulty]}

CANDIDATE'S RESUME:
${resumeText}

Please generate a mix of:
- Technical questions (if applicable)
- Behavioral questions
- Role-specific questions
- Problem-solving questions

Make sure questions match the ${difficulty} difficulty level.

Return ONLY a JSON array of questions, like this:
[
  "Question 1?",
  "Question 2?",
  "Question 3?"
]`;

    const completion = await groq.chat.completions.create({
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
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.8,
      max_tokens: 800
    });

    const content = completion.choices[0]?.message?.content || '';
    
    // Try to parse JSON
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      // Remove any text before the JSON array (like "Here are the questions:")
      // Find the first occurrence of '[' which should be the start of the JSON array
      const firstBracket = cleanedContent.indexOf('[');
      if (firstBracket > 0) {
        // Check if there's explanatory text before the array
        const textBefore = cleanedContent.substring(0, firstBracket).toLowerCase();
        if (textBefore.includes('here are') || textBefore.includes('questions') || textBefore.includes('following')) {
          cleanedContent = cleanedContent.substring(firstBracket);
        }
      }
      
      // Try to extract JSON array if it's embedded in text
      const jsonMatch = cleanedContent.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      const questions = JSON.parse(cleanedContent);
      if (Array.isArray(questions) && questions.length > 0) {
        // Filter out any prompt-like text or non-question content
        return questions
          .map(q => q.trim()) // Clean whitespace
          .filter(q => {
            const qLower = q.toLowerCase();
            // Exclude lines that look like prompts or instructions
            const isPromptText = 
              qLower.includes('here are') || 
              qLower.includes('these are') ||
              qLower.includes('below are') ||
              qLower.includes('the following') ||
              qLower.includes('generate') ||
              qLower.includes('candidate\'s resume') ||
              qLower.includes('based on the candidate') ||
              qLower.includes('based on your resume') ||
              qLower.includes('interview questions for') ||
              (qLower.includes('position') && !q.includes('?') && q.length < 100);
            
            return q.length > 10 && // Must be a real question
                   q.includes('?') && // Must end with question mark
                   !isPromptText;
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
          const isPromptText = 
            lineLower.includes('here are') ||
            lineLower.includes('these are') ||
            lineLower.includes('below are') ||
            lineLower.includes('the following') ||
            lineLower.includes('generate') ||
            lineLower.includes('candidate\'s resume') ||
            lineLower.includes('based on the candidate') ||
            lineLower.includes('based on your resume') ||
            lineLower.includes('interview questions for') ||
            lineLower.startsWith('return only') ||
            (lineLower.includes('position') && !line.includes('?') && line.length < 100);
          
          return line.length > 10 && 
                 line.includes('?') && // Must be a question
                 !isPromptText;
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
    console.error('Groq API Error:', error);
    // Return default questions if API fails
    return getDefaultQuestions(jobTitle);
  }
};

/**
 * Check if answer is valid and meaningful
 */
const isValidAnswer = (answer) => {
  if (!answer || typeof answer !== 'string') return false;
  
  const trimmed = answer.trim();
  
  // Too short to be meaningful
  if (trimmed.length < 10) return false;
  
  // Check if it's just random characters or gibberish
  const wordCount = trimmed.split(/\s+/).filter(w => w.length > 0).length;
  if (wordCount < 3) return false;
  
  // Check for nonsensical patterns (repeated characters, random letters)
  const repeatedCharPattern = /(.)\1{4,}/; // Same character repeated 5+ times
  if (repeatedCharPattern.test(trimmed)) return false;
  
  // Check if it's mostly non-alphabetic characters
  const alphaChars = trimmed.match(/[a-zA-Z]/g) || [];
  if (alphaChars.length / trimmed.length < 0.5) return false;
  
  return true;
};

/**
 * Evaluate interview answer
 * @param {string} question - The interview question
 * @param {string} answer - The candidate's answer
 * @returns {Promise<Object>} Evaluation with score, feedback, and ideal answer
 */
const evaluateAnswer = async (question, answer) => {
  try {
    // First check if answer is valid
    if (!isValidAnswer(answer)) {
      // Generate ideal answer even for invalid responses
      const idealAnswerPrompt = `Generate a well-structured, professional answer to this interview question:

QUESTION: ${question}

Provide ONLY the answer text itself (2-4 sentences), no explanations or meta-commentary. Just the answer a strong candidate would give.`;

      const idealCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'You are an expert career counselor. Provide ONLY the direct answer text itself. Do NOT include phrases like "Here\'s an example", "An ideal answer would be", "This demonstrates", or any explanatory text. Just provide the answer a strong candidate would give, directly.'
          },
          {
            role: 'user',
            content: idealAnswerPrompt
          }
        ],
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 300
      });

      let idealAnswer = idealCompletion.choices[0]?.message?.content || '';
      // Clean up ideal answer - remove any explanatory text
      idealAnswer = idealAnswer
        .replace(/^(here's|this is|an example|ideal answer|sample answer):?\s*/i, '')
        .replace(/^["']|["']$/g, '')
        .trim();

      return {
        score: 0,
        feedback: "The answer provided does not demonstrate understanding of the question. Please provide a clear, coherent response that addresses the question asked.",
        strengths: [],
        improvements: [
          "Provide a clear and coherent answer",
          "Demonstrate understanding of the topic",
          "Address the specific question asked",
          "Include specific examples or scenarios"
        ],
        idealAnswer: idealAnswer
      };
    }

    const prompt = `Evaluate the following interview answer strictly and fairly:

QUESTION: ${question}

CANDIDATE'S ANSWER: ${answer}

IMPORTANT SCORING GUIDELINES:
- Score 0-20: Answer is nonsensical, doesn't address the question, or is completely irrelevant
- Score 21-40: Answer shows minimal understanding, very brief or vague
- Score 41-60: Answer addresses the question but lacks depth, examples, or clarity
- Score 61-80: Good answer with clear points and some examples
- Score 81-100: Excellent answer with specific examples, demonstrates strong understanding

Provide evaluation in JSON format ONLY (no additional text):
{
  "score": <number 0-100>,
  "feedback": "<brief constructive feedback>",
  "strengths": ["<strength1>", "<strength2>"],
  "improvements": ["<improvement1>", "<improvement2>"],
  "idealAnswer": "<A direct, professional answer to the question (2-4 sentences). NO explanatory text, just the answer itself.>"
}

The idealAnswer must be ONLY the answer text, no phrases like "Here's an example" or "An ideal answer would be". Just provide the answer directly.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer evaluating candidate responses. Be strict and fair. If an answer is nonsensical, gibberish, or doesn\'t address the question, score it 0-20. Only give higher scores to answers that meaningfully address the question.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 600
    });

    const content = completion.choices[0]?.message?.content || '';
    
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      // Try to extract JSON object if it's embedded in text
      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      const parsed = JSON.parse(cleanedContent);
      
      // Clean up ideal answer - remove any explanatory prefixes and suffixes
      let idealAnswer = parsed.idealAnswer || '';
      if (idealAnswer) {
        // Remove common introductory phrases
        idealAnswer = idealAnswer
          .replace(/^(here's|this is|an example|ideal answer|sample answer|example answer|a good answer|the answer|answer|for example|for instance|one example|an ideal|a strong|a well-structured):?\s*/i, '')
          .replace(/^["']|["']$/g, '')
          .trim();
        
        // Remove explanatory text at the start
        idealAnswer = idealAnswer.replace(/^(in this|this demonstrates|this shows|this answer|this response|this example|this ideal)/i, '');
        
        // Remove explanatory text patterns throughout
        const explanatoryPatterns = [
          /(?:^|\.\s*)(this|this answer|this response|in this|here's|this demonstrates|this shows|this example|this ideal|this sample).*?\./gi,
          /(?:^|\.\s*)(an? ideal|a good|a strong|a well-structured|a sample|an example).*?\./gi,
          /(?:^|\.\s*)(by using|by demonstrating|by showing|by including).*?\./gi,
          /(?:^|\.\s*)(i've provided|i've included|i've demonstrated|i've shown).*?\./gi,
          /(?:^|\.\s*)(additionally,?\s*(i've|this|this answer|this response)).*$/i,
          /(?:^|\.\s*)(in this ideal answer,?\s*(i've|i|this)).*$/i,
          /(?:^|\.\s*)(this answer demonstrates|this response shows|this example illustrates).*$/i
        ];
        
        for (const pattern of explanatoryPatterns) {
          idealAnswer = idealAnswer.replace(pattern, '');
        }
        
        // Remove any remaining standalone explanatory sentences
        const sentences = idealAnswer.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const filteredSentences = sentences.filter(sentence => {
          const lower = sentence.toLowerCase().trim();
          return !lower.match(/^(this|here's|in this|this answer|this response|this example|this ideal|an ideal|a good|a strong|a well-structured|i've provided|i've included|i've demonstrated|i've shown|by using|by demonstrating|by showing|by including|additionally,?\s*(i've|this)|this answer demonstrates|this response shows|this example illustrates)/);
        });
        
        idealAnswer = filteredSentences.join('. ').trim();
        if (idealAnswer && !idealAnswer.endsWith('.') && !idealAnswer.endsWith('!') && !idealAnswer.endsWith('?')) {
          idealAnswer += '.';
        }
        
        idealAnswer = idealAnswer.trim();
      }
      
      // Ensure score is valid (0-100)
      let score = parseInt(parsed.score);
      if (isNaN(score) || score < 0) score = 0;
      if (score > 100) score = 100;
      
      // Ensure all fields are present
      return {
        score: score,
        feedback: parsed.feedback || content,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        idealAnswer: idealAnswer
      };
    } catch (e) {
      // If parsing fails, check if answer is valid
      if (!isValidAnswer(answer)) {
        return {
          score: 0,
          feedback: "The answer provided does not demonstrate understanding of the question. Please provide a clear, coherent response.",
          strengths: [],
          improvements: [
            "Provide a clear and coherent answer",
            "Demonstrate understanding of the topic",
            "Address the specific question asked"
          ],
          idealAnswer: ''
        };
      }
      
      return {
        score: 50,
        feedback: content || "Unable to generate detailed feedback at this time.",
        strengths: [],
        improvements: [],
        idealAnswer: ''
      };
    }
  } catch (error) {
    console.error('Groq API Error:', error);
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

