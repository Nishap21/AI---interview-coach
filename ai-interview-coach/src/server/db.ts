import fs from 'fs';
import path from 'path';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  targetRole: string;
  createdAt: string;
}

export interface QuestionRecord {
  id: string;
  interviewId: string;
  questionIndex: number;
  category: 'Technical' | 'HR' | 'Coding';
  questionText: string;
  sampleAnswer?: string;
  codeStarter?: string;
  userAnswer?: string;
  timeSpentSeconds?: number;
  score?: number;
  feedback?: string;
}

export interface FeedbackData {
  overallScore: number;
  communicationScore: number;
  technicalScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestedImprovements: string[];
  recommendedResources: Array<{
    title: string;
    type: string;
    description?: string;
    url?: string;
  }>;
  questionEvaluations?: Array<{
    questionIndex: number;
    score: number;
    feedback: string;
    modelAnswer: string;
  }>;
}

export interface InterviewRecord {
  id: string;
  userId: string;
  role: string;
  experienceLevel: string;
  difficulty: string;
  questionCount: number;
  status: 'in_progress' | 'completed';
  durationSeconds: number;
  overallScore?: number;
  communicationScore?: number;
  technicalScore?: number;
  feedback?: FeedbackData;
  createdAt: string;
  completedAt?: string;
  questions?: QuestionRecord[];
}

interface DatabaseSchema {
  users: UserRecord[];
  interviews: InterviewRecord[];
  questions: QuestionRecord[];
}

const DB_DIR = path.join(process.cwd(), 'database');
const DB_FILE = path.join(DB_DIR, 'app_data.json');

function ensureDbFile(): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      users: [],
      interviews: [],
      questions: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DatabaseSchema;
  } catch (err) {
    const initialData: DatabaseSchema = { users: [], interviews: [], questions: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
}

function saveDb(data: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const dbEngine = {
  getUserByEmail(email: string): UserRecord | undefined {
    const db = ensureDbFile();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  getUserById(id: string): UserRecord | undefined {
    const db = ensureDbFile();
    return db.users.find(u => u.id === id);
  },

  createUser(name: string, email: string, passwordHash: string, targetRole: string = 'Software Engineer'): UserRecord {
    const db = ensureDbFile();
    const newUser: UserRecord = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name,
      email: email.toLowerCase(),
      passwordHash,
      targetRole,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },

  createInterview(
    userId: string,
    role: string,
    experienceLevel: string,
    difficulty: string,
    questionCount: number,
    generatedQuestions: Array<{
      category: 'Technical' | 'HR' | 'Coding';
      questionText: string;
      sampleAnswer?: string;
      codeStarter?: string;
    }>
  ): InterviewRecord {
    const db = ensureDbFile();
    const interviewId = `int_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const questions: QuestionRecord[] = generatedQuestions.map((q, idx) => ({
      id: `q_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 5)}`,
      interviewId,
      questionIndex: idx + 1,
      category: q.category || 'Technical',
      questionText: q.questionText,
      sampleAnswer: q.sampleAnswer || '',
      codeStarter: q.codeStarter || '',
      userAnswer: '',
      timeSpentSeconds: 0
    }));

    const newInterview: InterviewRecord = {
      id: interviewId,
      userId,
      role,
      experienceLevel,
      difficulty,
      questionCount,
      status: 'in_progress',
      durationSeconds: 0,
      createdAt: new Date().toISOString()
    };

    db.interviews.push(newInterview);
    db.questions.push(...questions);
    saveDb(db);

    return {
      ...newInterview,
      questions
    };
  },

  getInterviewsByUserId(userId: string): InterviewRecord[] {
    const db = ensureDbFile();
    const userInterviews = db.interviews.filter(i => i.userId === userId);
    
    return userInterviews
      .map(interview => {
        const interviewQuestions = db.questions
          .filter(q => q.interviewId === interview.id)
          .sort((a, b) => a.questionIndex - b.questionIndex);
        return {
          ...interview,
          questions: interviewQuestions
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getInterviewById(interviewId: string): InterviewRecord | undefined {
    const db = ensureDbFile();
    const interview = db.interviews.find(i => i.id === interviewId);
    if (!interview) return undefined;

    const questions = db.questions
      .filter(q => q.interviewId === interviewId)
      .sort((a, b) => a.questionIndex - b.questionIndex);

    return {
      ...interview,
      questions
    };
  },

  deleteInterview(interviewId: string, userId: string): boolean {
    const db = ensureDbFile();
    const index = db.interviews.findIndex(i => i.id === interviewId && i.userId === userId);
    if (index === -1) return false;

    db.interviews.splice(index, 1);
    db.questions = db.questions.filter(q => q.interviewId !== interviewId);
    saveDb(db);
    return true;
  },

  saveInterviewAnswersAndFeedback(
    interviewId: string,
    durationSeconds: number,
    answersMap: Record<string, { userAnswer: string; timeSpentSeconds: number }>,
    feedback: FeedbackData
  ): InterviewRecord | undefined {
    const db = ensureDbFile();
    const interview = db.interviews.find(i => i.id === interviewId);
    if (!interview) return undefined;

    interview.status = 'completed';
    interview.durationSeconds = durationSeconds;
    interview.overallScore = feedback.overallScore;
    interview.communicationScore = feedback.communicationScore;
    interview.technicalScore = feedback.technicalScore;
    interview.feedback = feedback;
    interview.completedAt = new Date().toISOString();

    const questions = db.questions.filter(q => q.interviewId === interviewId);
    questions.forEach(q => {
      const ans = answersMap[q.id] || answersMap[q.questionIndex];
      if (ans) {
        q.userAnswer = ans.userAnswer;
        q.timeSpentSeconds = ans.timeSpentSeconds;
      }
      if (feedback.questionEvaluations) {
        const qEval = feedback.questionEvaluations.find(e => e.questionIndex === q.questionIndex);
        if (qEval) {
          q.score = qEval.score;
          q.feedback = qEval.feedback;
          if (qEval.modelAnswer) q.sampleAnswer = qEval.modelAnswer;
        }
      }
    });

    saveDb(db);

    return {
      ...interview,
      questions
    };
  }
};
