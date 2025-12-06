// OpenAI client setup
// Note: Install openai package in backend: npm install openai
const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

module.exports = openai;

