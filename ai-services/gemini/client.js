// Google Gemini client setup
// Note: Install @google/generative-ai package: npm install @google/generative-ai
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY);

// Get the generative model (using gemini-1.5-flash for free tier)
const model = genAI.getGenerativeModel({ 
  model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' 
});

module.exports = model;

