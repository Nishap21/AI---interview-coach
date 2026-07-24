-- SQLite Schema for AI Interview Coach

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    target_role TEXT DEFAULT 'Software Engineer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    experience_level TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    question_count INTEGER NOT NULL,
    status TEXT DEFAULT 'in_progress', -- 'in_progress', 'completed'
    duration_seconds INTEGER DEFAULT 0,
    overall_score INTEGER,
    communication_score INTEGER,
    technical_score INTEGER,
    feedback_json TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interview_questions (
    id TEXT PRIMARY KEY,
    interview_id TEXT NOT NULL,
    question_index INTEGER NOT NULL,
    category TEXT NOT NULL, -- 'Technical', 'HR', 'Coding'
    question_text TEXT NOT NULL,
    sample_answer TEXT,
    code_starter TEXT,
    user_answer TEXT,
    time_spent_seconds INTEGER DEFAULT 0,
    question_score INTEGER,
    question_feedback TEXT,
    FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_interviews_user ON interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_questions_interview ON interview_questions(interview_id);
