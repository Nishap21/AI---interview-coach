export type JobRole = 
  | 'Python Developer'
  | 'Data Analyst'
  | 'AI Engineer'
  | 'Software Engineer'
  | 'Frontend Engineer'
  | 'Full Stack Engineer'
  | 'DevOps Engineer'
  | 'Product Manager';

export type ExperienceLevel = 'Fresher' | 'Junior' | 'Mid-Level' | 'Senior';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type QuestionCategory = 'Technical' | 'HR' | 'Coding';

export interface User {
  id: string;
  name: string;
  email: string;
  targetRole: string;
  createdAt: string;
}

export interface Question {
  id: string;
  interviewId: string;
  questionIndex: number;
  category: QuestionCategory;
  questionText: string;
  sampleAnswer?: string;
  codeStarter?: string;
  userAnswer?: string;
  timeSpentSeconds?: number;
  score?: number;
  feedback?: string;
}

export interface ResourceItem {
  title: string;
  type: string;
  description?: string;
  url?: string;
}

export interface QuestionEvaluation {
  questionIndex: number;
  score: number;
  feedback: string;
  modelAnswer: string;
}

export interface FeedbackData {
  overallScore: number;
  communicationScore: number;
  technicalScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestedImprovements: string[];
  recommendedResources: ResourceItem[];
  questionEvaluations?: QuestionEvaluation[];
}

export interface Interview {
  id: string;
  userId: string;
  role: JobRole | string;
  experienceLevel: ExperienceLevel | string;
  difficulty: DifficultyLevel | string;
  questionCount: number;
  status: 'in_progress' | 'completed';
  durationSeconds: number;
  overallScore?: number;
  communicationScore?: number;
  technicalScore?: number;
  feedback?: FeedbackData;
  createdAt: string;
  completedAt?: string;
  questions?: Question[];
}

export interface InterviewSetupConfig {
  role: JobRole | string;
  experienceLevel: ExperienceLevel;
  difficulty: DifficultyLevel;
  questionCount: number;
}
