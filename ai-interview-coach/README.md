# 🎯 AI Interview Coach

A modern, full-stack AI-powered Interview Coach web application. Built with React.js, Express / Node.js & Python FastAPI architecture, SQLite database, and Google Gemini 3.6 Flash AI API.

The platform conducts realistic technical, HR, and coding interview practice sessions, evaluates candidate answers in real time, and provides detailed performance feedback, scores, and personalized learning resources.

---

## 🌟 Key Features

- **🔐 Authentication & Security**
  - User Registration & Login with Password Hashing (`bcrypt`)
  - JWT Stateless Bearer Token Authorization
  - Target Role customization (Python Developer, Data Analyst, AI Engineer, Software Engineer, etc.)

- **📊 Comprehensive Dashboard**
  - Personal Welcome Banner & Candidate Profile
  - Key Performance Indicators: Total Interviews, Average Overall Score, Technical Depth, Communication Score
  - Search & Multi-Filter Previous Interview History (by keyword, role, difficulty)

- **⚙️ Tailored Interview Setup**
  - Select Job Role: Python Developer, Data Analyst, AI Engineer, Software Engineer, Frontend Engineer, Full Stack, DevOps, Product Manager
  - Select Experience Level: Fresher, Junior, Mid-Level, Senior
  - Select Difficulty Tier: Easy, Medium, Hard
  - Select Question Count: 5, 10, 15

- **🤖 AI Interview Engine**
  - Dynamically generated Technical, HR, and Coding questions powered by Gemini 3.6 Flash
  - One Question at a Time with interactive question counter and progress bar
  - Live Interview Timer with Pause / Resume functionality
  - Code Editor / Starter Snippet box for coding challenges
  - Integrated **Voice-to-Text Dictation** using Web Speech API

- **📈 Performance Feedback & Analytics**
  - Overall Performance Score (0–100), Communication Score, and Technical Depth Score
  - Key Strengths & Areas for Growth / Weaknesses analysis
  - Actionable Suggested Improvements checklist
  - Detailed Question-by-Question breakdown comparing Candidate Response vs Exemplary Model Answer Key
  - Curated Learning Resources with direct links
  - **Copy Summary to Clipboard** & **Download PDF Performance Report** (using `jsPDF`)
  - Celebration Confetti animation on report generation

- **🌓 Additional Features**
  - Persistent Dark / Light Mode with instant toggle
  - Responsive, modern Tailwind CSS UI layout with smooth Framer Motion transitions

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Icons & Animations**: Lucide React, Motion (Framer Motion), Canvas-Confetti
- **PDF Export**: jsPDF

### Backend & Database
- **Server**: Express.js (Node.js) & Python FastAPI (`backend/main.py`)
- **Database**: SQLite (`database/schema.sql`, `database/app_data.json`)
- **AI Integration**: Google GenAI SDK (`@google/genai`) using model `gemini-3.6-flash`
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`)

---

## 📁 Folder Structure

```
.
├── backend/                  # Python FastAPI Backend Reference Service
│   ├── ai_service.py         # Gemini API generation logic
│   ├── auth.py               # Password hashing & JWT logic
│   ├── database.py           # SQLAlchemy SQLite engine setup
│   ├── main.py               # FastAPI entry points
│   ├── models.py             # SQLAlchemy User & Interview ORM Models
│   ├── requirements.txt      # Python dependencies
│   └── schemas.py            # Pydantic request/response schemas
├── database/                 # Database Artifacts & Persistence
│   ├── app_data.json         # Active JSON/SQLite persistence store
│   ├── sample_data.sql       # Seed data SQL script
│   └── schema.sql            # SQLite DDL Schema definition
├── src/                      # Frontend Source
│   ├── components/
│   │   ├── ActiveInterview.tsx  # Interactive interview room & voice dictation
│   │   ├── AuthModal.tsx        # Login & Registration modal
│   │   ├── Dashboard.tsx        # Candidate statistics & history search
│   │   ├── FeedbackReport.tsx   # Detailed scores & learning resources
│   │   ├── InterviewSetup.tsx   # Role & difficulty setup form
│   │   └── Navbar.tsx           # Navigation & Dark/Light mode toggle
│   ├── context/
│   │   ├── AuthContext.tsx      # User auth state manager
│   │   └── ThemeContext.tsx     # Theme switcher
│   ├── utils/
│   │   └── pdfGenerator.ts      # jsPDF performance report builder
│   ├── App.tsx                  # Main React container
│   ├── main.tsx                 # Entry point
│   └── types.ts                 # Shared TypeScript interfaces
├── .env.example              # Environment variables template
├── metadata.json             # AI Studio metadata configuration
├── package.json              # Node dependencies & npm scripts
├── server.ts                 # Full-stack Node.js Express server
└── vite.config.ts            # Vite configuration
```

---

## 🚀 Installation & Local Run

### Prerequisites
- Node.js 20+ and npm / bun installed

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd ai-interview-coach
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```env
GEMINI_API_KEY="your-gemini-api-key"
JWT_SECRET="your-super-secret-jwt-key"
```

### 3. Run Development Server
```bash
npm run dev
```
The application will launch at `http://localhost:3000`.

---

## 🔌 API Documentation

| Endpoint | Method | Description | Auth Required |
|---|---|---|---|
| `/api/register` | `POST` | Register a new candidate account | No |
| `/api/login` | `POST` | Authenticate user & receive JWT token | No |
| `/api/auth/me` | `GET` | Fetch authenticated user profile | Yes |
| `/api/interviews` | `GET` | Retrieve candidate's interview history | Yes |
| `/api/interviews/:id` | `GET` | Fetch specific interview details | Yes |
| `/api/interviews/:id` | `DELETE` | Delete an interview record | Yes |
| `/api/interviews/generate` | `POST` | Generate AI questions for selected role | Yes |
| `/api/interviews/submit` | `POST` | Evaluate candidate answers & generate feedback | Yes |

---

## 🖼️ Screenshots Placeholder

- **Dashboard**: `[Screenshot: Candidate Dashboard with Stats & History]`
- **Interview Setup**: `[Screenshot: Role & Difficulty Selection]`
- **Active Interview**: `[Screenshot: Live Interview Room with Timer & Code Editor]`
- **Performance Report**: `[Screenshot: AI Scores, Strengths, Weaknesses, & PDF Export]`

---

## 📄 License
Apache-2.0
