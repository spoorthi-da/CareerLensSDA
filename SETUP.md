# CareerLens Setup Guide

## Quick Setup

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

1. Copy `env.example` to `backend/.env`
2. Update the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here
CLIENT_URL=http://localhost:3000
```

### 3. Start MongoDB

Make sure MongoDB is running on your system or use MongoDB Atlas.

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Customizing Background Images

1. Place your background image in `frontend/public/images/`
2. Open `frontend/src/components/Layout/Layout.js`
3. Find the `backgroundImage` property and update the path:
   ```jsx
   backgroundImage: 'url(/images/your-background.jpg)',
   ```
4. Adjust the overlay opacity by modifying the `backgroundColor` in the `'&::before'` style

## Project Structure

- `/backend` - Express.js API server
- `/frontend` - React.js frontend application
- `/ai-services` - OpenAI integration and AI utilities
- `/uploads` - Resume file storage

## Features

✅ User Authentication (Register/Login)
✅ Resume Upload & AI Analysis
✅ Skill Gap Detection
✅ Learning Resources
✅ Mock Interview with AI

## API Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/resumes/upload` - Upload resume
- `GET /api/resumes` - Get user's resumes
- `GET /api/resumes/:id` - Get resume details
- `POST /api/interviews/start` - Start interview
- `POST /api/interviews/:id/answer` - Submit answer
- `GET /api/skills` - Get all skills

## Troubleshooting

**MongoDB Connection Error:**
- Check if MongoDB is running
- Verify MONGODB_URI in .env file

**OpenAI API Error:**
- Verify OPENAI_API_KEY is correct
- Check API quota/billing

**Port Already in Use:**
- Change PORT in backend/.env
- Kill process using port: `lsof -ti:5000 | xargs kill`

