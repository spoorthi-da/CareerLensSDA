# Gemini API Setup Guide

This project has been migrated from OpenAI to Google Gemini API (free tier).

## Getting Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

## Environment Variables

Add the following to your `.env` file in the `backend` directory:

```env
# Gemini API Configuration
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-1.5-flash
GEMINI_MAX_RETRIES=3
GEMINI_RETRY_BASE_MS=1000
```

**Note:** You can also use `GOOGLE_AI_API_KEY` instead of `GEMINI_API_KEY` if you prefer.

## Installing Dependencies

Run the following commands to install the required packages:

```bash
# In the backend directory
cd backend
npm install @google/generative-ai

# In the ai-services directory (if you use it)
cd ../ai-services
npm install @google/generative-ai
```

## Free Tier Limits

Google Gemini API (gemini-1.5-flash) offers:
- **Free tier**: 60 requests per minute
- **No credit card required** for free tier
- Generous free quota for development

## Troubleshooting

- **429 Error (Rate Limit)**: The code automatically retries with exponential backoff. If you hit the limit, wait a minute and try again.
- **404 Error (Model Not Found)**: Make sure you're using `gemini-1.5-flash` or `gemini-1.5-pro` as the model name. The old `gemini-pro` model is deprecated.
- **Invalid API Key**: Make sure your `GEMINI_API_KEY` is set correctly in your `.env` file.
- **Module Not Found**: Run `npm install` in both `backend` and `ai-services` directories.

