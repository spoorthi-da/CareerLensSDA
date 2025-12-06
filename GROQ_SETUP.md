# Groq API Setup Guide

This project has been migrated to use Groq API (very fast, free tier).

## Why Groq?

- ⚡ **Extremely Fast**: Responses in milliseconds
- 🆓 **Generous Free Tier**: 14,400 requests per day
- 💳 **No Credit Card Required**: For free tier
- 🚀 **High Performance**: Powered by optimized inference

## Getting Your Groq API Key

1. Go to [Groq Console](https://console.groq.com/)
2. Sign up or sign in with your account
3. Navigate to API Keys section
4. Click "Create API Key"
5. Copy your API key

## Environment Variables

Add the following to your `.env` file in the `backend` directory:

```env
# Groq API Configuration
GROQ_API_KEY=your_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_MAX_RETRIES=3
GROQ_RETRY_BASE_MS=1000
```

### Available Models

- `llama-3.3-70b-versatile` (Recommended - best balance, latest version)
- `llama-3.1-8b-instant` (Fastest)
- `mixtral-8x7b-32768` (Good for longer context)
- `gemma2-9b-it` (Smaller, faster)
- `llama-3.1-70b-versatile` (Deprecated - use llama-3.3-70b-versatile instead)

## Installing Dependencies

Run the following commands to install the required packages:

```bash
# In the backend directory
cd backend
npm install groq-sdk

# In the ai-services directory
cd ../ai-services
npm install groq-sdk
```

## Free Tier Limits

Groq API offers:
- **Free tier**: 14,400 requests per day
- **No credit card required** for free tier
- **Very fast responses** (usually < 1 second)
- **High rate limits** (much higher than other free tiers)

## Troubleshooting

- **429 Error (Rate Limit)**: The code automatically retries with exponential backoff. Groq has very high limits, so this is rare.
- **401/403 Error (Authentication)**: Make sure your `GROQ_API_KEY` is set correctly in your `.env` file.
- **Module Not Found**: Run `npm install groq-sdk` in both `backend` and `ai-services` directories.
- **Model Not Found**: Make sure you're using a valid model name. Check available models in Groq console.

## Performance

Groq is significantly faster than other AI APIs:
- Typical response time: **200-500ms**
- Can handle high concurrent requests
- Optimized for production use

## Migration from Gemini

If you were using Gemini before:
1. Remove `GEMINI_API_KEY` from `.env`
2. Add `GROQ_API_KEY` to `.env`
3. Restart your server

The code will automatically use Groq now!

