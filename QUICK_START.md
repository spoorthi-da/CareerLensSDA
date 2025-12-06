# CareerLens - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd ../frontend
npm install
```

### Step 2: Setup Environment

1. Copy `env.example` to `backend/.env`
2. Add your credentials:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/careerlens
JWT_SECRET=your_secret_key_here
OPENAI_API_KEY=sk-your-openai-key
CLIENT_URL=http://localhost:3000
```

### Step 3: Start Servers

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Terminal 2:**
```bash
cd frontend
npm start
```

### Step 4: Open Browser

Visit: **http://localhost:3000**

---

## ✨ Features Available

1. **Register/Login** - Create account or login
2. **Upload Resume** - Get AI-powered resume analysis
3. **View Skills** - Browse skill directory
4. **Mock Interview** - Practice with AI
5. **Dashboard** - Track your progress

---

## 🎨 Customize Background

1. Add image to: `frontend/public/images/background.jpg`
2. Or update path in: `frontend/src/components/Layout/Layout.js`

---

## 📁 Project Structure

```
CareerLens-New/
├── backend/          # Express API
├── frontend/         # React App  
├── ai-services/      # OpenAI Integration
└── uploads/          # Resume Storage
```

---

## 🔧 Troubleshooting

**MongoDB not connecting?**
- Make sure MongoDB is running
- Check MONGODB_URI in .env

**OpenAI errors?**
- Verify API key is correct
- Check API quota

**Port in use?**
- Change PORT in backend/.env

---

Enjoy building your career! 🎓

