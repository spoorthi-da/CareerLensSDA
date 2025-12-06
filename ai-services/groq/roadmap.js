const groq = require('./client');

/**
 * Generate career roadmap based on job title
 * @param {string} jobTitle - The target job title
 * @param {string} resumeText - Optional resume text for context
 * @returns {Promise<Object>} Roadmap with steps, skills, and timeline
 */
const generateRoadmap = async (jobTitle, resumeText = '') => {
  try {
    const prompt = `Create a comprehensive career roadmap showing PROGRESSION from entry-level to ${jobTitle}.

IMPORTANT: Show the complete career progression path starting from entry-level positions, NOT directly to ${jobTitle}. For example:
- If job title is "Senior Data Analyst", show: Data Analyst → Mid-Level Data Analyst → Senior Data Analyst
- If job title is "Senior Developer", show: Junior Developer → Mid-Level Developer → Senior Developer
- Always start from entry-level and progress step by step

${resumeText ? `CANDIDATE'S CURRENT BACKGROUND:\n${resumeText}\n\n` : ''}

Please provide a structured roadmap in JSON format with the following structure:
{
  "jobTitle": "${jobTitle}",
  "overview": "Brief 2-3 sentence overview of the role and career progression path from entry to target level",
  "timeline": "Estimated timeline to reach ${jobTitle} (e.g., '3-5 years', '5-8 years')",
  "steps": [
    {
      "phase": "Entry Level (e.g., 'Foundation', 'Junior')",
      "title": "Entry-level position title (e.g., 'Data Analyst', 'Junior Developer')",
      "description": "Detailed description of what to learn/do at this level",
      "skills": ["Skill 1", "Skill 2"],
      "resources": ["Resource suggestion 1", "Resource suggestion 2"],
      "duration": "Estimated duration (e.g., '0-2 years')"
    },
    {
      "phase": "Mid Level (e.g., 'Intermediate', 'Mid-Level')",
      "title": "Mid-level position title",
      "description": "What to learn/do to progress to this level",
      "skills": ["Skill 1", "Skill 2"],
      "resources": ["Resource suggestion 1", "Resource suggestion 2"],
      "duration": "Estimated duration (e.g., '2-5 years')"
    },
    {
      "phase": "Senior Level (e.g., 'Advanced', 'Senior')",
      "title": "Senior position title (target: ${jobTitle})",
      "description": "What to learn/do to reach senior level",
      "skills": ["Skill 1", "Skill 2"],
      "resources": ["Resource suggestion 1", "Resource suggestion 2"],
      "duration": "Estimated duration (e.g., '5-8 years')"
    }
  ],
  "keySkills": ["Essential skill 1", "Essential skill 2"],
  "certifications": ["Recommended certification 1", "Recommended certification 2"]
}

Return ONLY valid JSON, no additional text. Do NOT include "tips" field.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert career counselor and mentor. Create detailed, actionable career roadmaps that help people achieve their career goals.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 2000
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
      
      const roadmap = JSON.parse(cleanedContent);
      
      // Validate and structure the roadmap
      return {
        jobTitle: roadmap.jobTitle || jobTitle,
        overview: roadmap.overview || `A comprehensive guide to becoming a ${jobTitle}`,
        timeline: roadmap.timeline || '3-5 years',
        steps: Array.isArray(roadmap.steps) ? roadmap.steps : [],
        keySkills: Array.isArray(roadmap.keySkills) ? roadmap.keySkills : [],
        certifications: Array.isArray(roadmap.certifications) ? roadmap.certifications : []
      };
    } catch (e) {
      console.error('Error parsing roadmap JSON:', e);
      // Return a default roadmap structure
      return getDefaultRoadmap(jobTitle);
    }
  } catch (error) {
    console.error('Groq API Error:', error);
    // Return default roadmap if API fails
    return getDefaultRoadmap(jobTitle);
  }
};

/**
 * Get default roadmap structure if API fails
 */
const getDefaultRoadmap = (jobTitle) => {
  return {
    jobTitle: jobTitle,
    overview: `This roadmap will guide you through the essential steps to become a ${jobTitle}.`,
    timeline: '6-12 months',
    steps: [
      {
        phase: 'Foundation',
        title: 'Learn Fundamentals',
        description: 'Start with the basics of the field',
        skills: ['Basic concepts', 'Fundamental tools'],
        resources: ['Online courses', 'Documentation'],
        duration: '2-3 months'
      },
      {
        phase: 'Intermediate',
        title: 'Build Projects',
        description: 'Apply your knowledge through hands-on projects',
        skills: ['Practical application', 'Problem-solving'],
        resources: ['Project ideas', 'Tutorials'],
        duration: '2-3 months'
      },
      {
        phase: 'Advanced',
        title: 'Specialize and Network',
        description: 'Focus on specialization and building professional connections',
        skills: ['Advanced techniques', 'Industry knowledge'],
        resources: ['Professional networks', 'Advanced courses'],
        duration: '2-3 months'
      }
    ],
    keySkills: ['Core skill 1', 'Core skill 2', 'Core skill 3'],
    certifications: ['Relevant certification']
  };
};

module.exports = { generateRoadmap };

