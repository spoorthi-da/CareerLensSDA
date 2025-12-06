# CareerLens - AI-Powered Career Guidance Platform

A modern web application that helps fresh graduates with personalized career guidance using AI to review resumes, identify skill gaps, suggest learning resources, and provide interview preparation.

## 🚀 Features

- **AI Resume Analysis**: Upload and get detailed feedback on your resume
- **Skill Gap Detection**: Identify missing skills and get recommendations
- **Learning Resources**: Curated resources to bridge skill gaps
- **Mock Interviews**: Practice with AI-generated interview questions
- **User Dashboard**: Track progress and view recommendations
- **Customizable UI**: Easy background image customization

## 📁 Project Structure

```
CareerLens-New/
├── backend/              # Express.js backend server
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   ├── utils/           # Utility functions
│   └── server.js        # Server entry point
│
├── frontend/            # React.js frontend
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── contexts/    # React contexts
│   │   ├── hooks/       # Custom hooks
│   │   ├── utils/       # Utility functions
│   │   ├── assets/      # Images, styles
│   │   └── App.js       # Main app component
│   └── package.json
│
├── ai-services/         # AI integration services
│   ├── openai/          # OpenAI API integration
│   ├── prompts/         # AI prompt templates
│   └── utils/           # AI utility functions
│
├── uploads/             # Resume uploads directory
└── .env.example         # Environment variables template
```

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Frontend**: React.js, Material-UI, Axios
- **AI**: OpenAI GPT API
- **Authentication**: JWT

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- OpenAI API Key
- npm or yarn

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `backend/.env` and fill in your values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
OPENAI_API_KEY=your_openai_api_key
CLIENT_URL=http://localhost:3000
```

### 3. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

The application will be available at `http://localhost:3000`

## 🎨 Customizing UI Backgrounds

To customize the background image:

1. **Add your image:**
   - Place your background image in `frontend/public/images/`
   - Supported formats: JPG, PNG, WebP
   - Recommended size: 1920x1080 or larger

2. **Update Layout component:**
   - Open `frontend/src/components/Layout/Layout.js`
   - Find the `backgroundImage` property and update:
     ```jsx
     backgroundImage: 'url(/images/your-background.jpg)',
     ```

3. **Adjust overlay (optional):**
   - Modify the `backgroundColor` in the `'&::before'` style
   - Change opacity: `rgba(255, 255, 255, 0.85)` (last value is opacity)

## 📝 License

MIT License

