// Groq client setup
// Note: Install groq-sdk package: npm install groq-sdk
const Groq = require('groq-sdk');

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

module.exports = groq;

