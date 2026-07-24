import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { dbEngine, FeedbackData } from './src/server/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ai-interview-coach-secret-key-2026';

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // --- Auth Endpoints ---

  app.post('/api/register', async (req: Request, res: Response) => {
    try {
      const { name, email, password, targetRole } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
      }

      const existing = dbEngine.getUserByEmail(email);
      if (existing) {
        res.status(400).json({ error: 'User with this email already exists' });
        return;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = dbEngine.createUser(name, email, passwordHash, targetRole || 'Software Engineer');

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          createdAt: user.createdAt
        }
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      res.status(500).json({ error: err.message || 'Server error during registration' });
    }
  });

  app.post('/api/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const user = dbEngine.getUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          createdAt: user.createdAt
        }
      });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ error: err.message || 'Server error during login' });
    }
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthRequest, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = dbEngine.getUserById(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      targetRole: user.targetRole,
      createdAt: user.createdAt
    });
  });

  // --- Interview Endpoints ---

  app.get('/api/interviews', authenticateToken, (req: AuthRequest, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const interviews = dbEngine.getInterviewsByUserId(req.user.id);
    res.json(interviews);
  });

  app.get('/api/interviews/:id', authenticateToken, (req: AuthRequest, res: Response) => {
    const interview = dbEngine.getInterviewById(req.params.id);
    if (!interview) {
      res.status(404).json({ error: 'Interview not found' });
      return;
    }
    if (interview.userId !== req.user?.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    res.json(interview);
  });

  app.delete('/api/interviews/:id', authenticateToken, (req: AuthRequest, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const deleted = dbEngine.deleteInterview(req.params.id, req.user.id);
    if (!deleted) {
      res.status(404).json({ error: 'Interview not found or could not be deleted' });
      return;
    }
    res.json({ success: true, message: 'Interview deleted' });
  });

  // Generate Questions for Setup
  app.post('/api/interviews/generate', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { role, experienceLevel, difficulty, questionCount } = req.body;
      const count = Math.min(Math.max(parseInt(questionCount, 10) || 5, 3), 15);

      const ai = getGeminiClient();
      let generatedQuestions: Array<{
        category: 'Technical' | 'HR' | 'Coding';
        questionText: string;
        sampleAnswer?: string;
        codeStarter?: string;
      }> = [];

      if (ai) {
        try {
          const prompt = `You are a Principal Technical Recruiter and Engineering Manager conducting an interview for the role of '${role}' at '${experienceLevel}' level with '${difficulty}' difficulty.
Generate exactly ${count} unique, realistic interview questions.
Ensure a balanced mix of:
- Technical Architecture & Core Language/Framework Concepts
- HR & Behavioral Leadership Questions (STAR method expectations)
- Practical Coding / System Design / Scenario Problem Solving (include clean starter code or method signature if coding)

Return JSON according to the schema provided.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING, description: 'Technical, HR, or Coding' },
                    questionText: { type: Type.STRING, description: 'Question narrative' },
                    sampleAnswer: { type: Type.STRING, description: 'Ideal key response points' },
                    codeStarter: { type: Type.STRING, description: 'Starter code or template if applicable' }
                  },
                  required: ['category', 'questionText']
                }
              }
            }
          });

          if (response.text) {
            const parsed = JSON.parse(response.text.trim());
            if (Array.isArray(parsed) && parsed.length > 0) {
              generatedQuestions = parsed.map(q => ({
                category: ['Technical', 'HR', 'Coding'].includes(q.category) ? q.category : 'Technical',
                questionText: q.questionText,
                sampleAnswer: q.sampleAnswer || '',
                codeStarter: q.codeStarter || (q.category === 'Coding' ? `// Starter snippet for ${role}\nfunction solution() {\n  // Write your implementation\n}` : '')
              }));
            }
          }
        } catch (geminiError) {
          console.error('Gemini question generation error, falling back to dynamic generator:', geminiError);
        }
      }

      // Fallback generator if AI API failed or key missing
      if (generatedQuestions.length === 0) {
        generatedQuestions = generateFallbackQuestions(role, experienceLevel, difficulty, count);
      }

      const newInterview = dbEngine.createInterview(
        req.user.id,
        role || 'Software Engineer',
        experienceLevel || 'Mid-Level',
        difficulty || 'Medium',
        count,
        generatedQuestions
      );

      res.json(newInterview);
    } catch (err: any) {
      console.error('Error generating interview:', err);
      res.status(500).json({ error: err.message || 'Failed to generate interview' });
    }
  });

  // Submit Answers and Generate AI Feedback
  app.post('/api/interviews/submit', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { interviewId, durationSeconds, answersMap } = req.body;
      const interview = dbEngine.getInterviewById(interviewId);

      if (!interview) {
        res.status(404).json({ error: 'Interview not found' });
        return;
      }

      if (interview.userId !== req.user.id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      const ai = getGeminiClient();
      let feedback: FeedbackData | null = null;

      const qAndAForPrompt = (interview.questions || []).map(q => {
        const userAns = answersMap?.[q.id]?.userAnswer || answersMap?.[q.questionIndex]?.userAnswer || 'No response provided.';
        return {
          questionIndex: q.questionIndex,
          category: q.category,
          questionText: q.questionText,
          candidateAnswer: userAns,
          timeSpentSeconds: answersMap?.[q.id]?.timeSpentSeconds || 0
        };
      });

      if (ai) {
        try {
          const prompt = `Evaluate candidate responses for a '${interview.role}' (${interview.experienceLevel} level, ${interview.difficulty} difficulty) interview.
Interview Questions and Candidate Answers:
${JSON.stringify(qAndAForPrompt, null, 2)}

Provide a strict, professional, and constructive assessment:
- Overall Score (0-100)
- Communication Score (0-100)
- Technical Score (0-100)
- Highlight key Strengths (3-5 concise bullet points)
- Highlight key Areas for Growth / Weaknesses (3-5 concise bullet points)
- Actionable Suggested Improvements (3-5 actionable tips)
- Per-question score (0-100), concise feedback, and exemplary model answer key
- Recommended Learning Resources (title, category type, description, and helpful URL)

Return strict JSON adhering to the schema.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallScore: { type: Type.INTEGER },
                  communicationScore: { type: Type.INTEGER },
                  technicalScore: { type: Type.INTEGER },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
                  questionEvaluations: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        questionIndex: { type: Type.INTEGER },
                        score: { type: Type.INTEGER },
                        feedback: { type: Type.STRING },
                        modelAnswer: { type: Type.STRING }
                      },
                      required: ['questionIndex', 'score', 'feedback', 'modelAnswer']
                    }
                  },
                  recommendedResources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        description: { type: Type.STRING },
                        url: { type: Type.STRING }
                      },
                      required: ['title', 'type']
                    }
                  }
                },
                required: ['overallScore', 'communicationScore', 'technicalScore', 'strengths', 'weaknesses', 'suggestedImprovements']
              }
            }
          });

          if (response.text) {
            const parsed = JSON.parse(response.text.trim());
            feedback = parsed as FeedbackData;
          }
        } catch (geminiError) {
          console.error('Gemini evaluation error, using fallback evaluator:', geminiError);
        }
      }

      if (!feedback) {
        feedback = generateFallbackFeedback(interview, qAndAForPrompt);
      }

      const updatedInterview = dbEngine.saveInterviewAnswersAndFeedback(
        interviewId,
        durationSeconds || 0,
        answersMap || {},
        feedback
      );

      res.json(updatedInterview);
    } catch (err: any) {
      console.error('Error submitting interview answers:', err);
      res.status(500).json({ error: err.message || 'Failed to submit interview answers' });
    }
  });

  // --- Serve Vite / Production ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

function generateFallbackQuestions(
  role: string,
  experience: string,
  difficulty: string,
  count: number
) {
  const catalog = [
    {
      category: 'Technical' as const,
      questionText: `Explain how memory management and asynchronous execution work in modern ${role} applications. What are potential race conditions or memory leaks?`,
      sampleAnswer: 'Clear explanation of stack vs heap, event loop / memory retention, garbage collection hooks, and async concurrency patterns.',
      codeStarter: ''
    },
    {
      category: 'Technical' as const,
      questionText: `What key architectural design patterns would you employ when building a high-throughput microservice system for ${role}?`,
      sampleAnswer: 'Discussing API Gateway, Circuit Breaker, Caching strategies (Redis/Memcached), Message Queues (Kafka/RabbitMQ), and DB partitioning.',
      codeStarter: ''
    },
    {
      category: 'HR' as const,
      questionText: 'Describe a situation where you encountered a major technical disagreement with a team member or product manager. How did you resolve it?',
      sampleAnswer: 'STAR method approach: Situation, Task, Action focused on objective benchmark metrics/data, and positive collaborative Outcome.',
      codeStarter: ''
    },
    {
      category: 'Coding' as const,
      questionText: `Implement an optimized algorithm that parses an array of system log records and identifies the top 3 longest request latencies in O(N log K) time.`,
      sampleAnswer: 'Using a Min-Heap of size K (3) while iterating through N items to maintain high spatial and temporal efficiency.',
      codeStarter: `// Coding Challenge for ${role}\nfunction findTopKLatencies(logs: Array<{ id: string, durationMs: number }>, k: number = 3) {\n  // Implement your solution here\n  return [];\n}`
    },
    {
      category: 'Technical' as const,
      questionText: `How do you approach database query optimization, indexing strategy, and database migrations in production?`,
      sampleAnswer: 'EXPLAIN plans, composite indexing, zero-downtime migration scripts, and monitoring slow query logs.',
      codeStarter: ''
    },
    {
      category: 'HR' as const,
      questionText: 'How do you prioritize competing deadlines when sprint requirements shift suddenly mid-cycle?',
      sampleAnswer: 'Clear communication with stakeholders, MOSCOW prioritization, breaking tasks into deliverables, and setting realistic expectations.',
      codeStarter: ''
    },
    {
      category: 'Coding' as const,
      questionText: `Design and implement a rate-limiter algorithm (e.g. Token Bucket or Leaky Bucket) to protect API endpoints.`,
      sampleAnswer: 'Tracking timestamps and current token capacity with thread safety / atomic operations.',
      codeStarter: `class RateLimiter {\n  constructor(capacity, refillRate) {\n    this.capacity = capacity;\n    this.refillRate = refillRate;\n  }\n\n  allowRequest(userId) {\n    // Implement rate limiting check\n    return true;\n  }\n}`
    }
  ];

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = catalog[i % catalog.length];
    result.push({
      category: item.category,
      questionText: `[${role} - ${difficulty}] Q${i + 1}: ${item.questionText}`,
      sampleAnswer: item.sampleAnswer,
      codeStarter: item.codeStarter
    });
  }
  return result;
}

function generateFallbackFeedback(interview: any, qAndA: any[]): FeedbackData {
  let answeredCount = 0;
  let wordCountTotal = 0;

  qAndA.forEach(q => {
    const ans = q.candidateAnswer?.trim() || '';
    if (ans.length > 5) {
      answeredCount++;
      wordCountTotal += ans.split(/\s+/).length;
    }
  });

  const completionRatio = qAndA.length > 0 ? answeredCount / qAndA.length : 0;
  const avgWords = answeredCount > 0 ? wordCountTotal / answeredCount : 0;

  let baseTechScore = Math.round(65 + completionRatio * 25 + Math.min(avgWords * 0.3, 10));
  let baseCommScore = Math.round(60 + completionRatio * 30 + Math.min(avgWords * 0.2, 10));

  baseTechScore = Math.min(Math.max(baseTechScore, 45), 96);
  baseCommScore = Math.min(Math.max(baseCommScore, 50), 98);
  const overall = Math.round((baseTechScore * 0.6) + (baseCommScore * 0.4));

  return {
    overallScore: overall,
    communicationScore: baseCommScore,
    technicalScore: baseTechScore,
    strengths: [
      `Demonstrated good engagement across ${answeredCount} of ${qAndA.length} interview questions`,
      'Structured approach to addressing technical requirements and system design concepts',
      'Articulated trade-offs clearly when outlining practical implementations'
    ],
    weaknesses: [
      'Could incorporate more quantitative metrics (e.g. latency numbers, throughput targets) in responses',
      'Elaborate further on edge cases and failure recovery mechanisms for production systems',
      'Expand on concrete STAR examples during behavioral leadership scenarios'
    ],
    suggestedImprovements: [
      'Practice answering coding questions using clear step-by-step pseudo-code before writing final syntax',
      'Use the STAR method (Situation, Task, Action, Result) consistently for HR and behavioral questions',
      'Deepen knowledge of system resilience patterns (e.g. Circuit Breakers, Retry policies with backoff)'
    ],
    questionEvaluations: qAndA.map(q => ({
      questionIndex: q.questionIndex,
      score: q.candidateAnswer?.length > 20 ? Math.min(85, Math.floor(60 + (q.candidateAnswer.length / 5))) : 40,
      feedback: q.candidateAnswer?.length > 20
        ? 'Good coverage of basic concepts. Include more specific implementation details and performance considerations.'
        : 'Answer was concise or incomplete. Elaborate more on technical mechanisms and trade-offs.',
      modelAnswer: q.questionText.includes('Coding')
        ? 'An optimal solution involves validating input bounds, choosing appropriate data structures, handling edge cases, and stating time/space complexity.'
        : 'An exemplary response addresses core concepts directly, provides real-world context, explains architecture choices, and summarizes outcomes.'
    })),
    recommendedResources: [
      {
        title: `${interview.role} Interview Handbook`,
        type: 'Documentation',
        description: 'Comprehensive guide covering algorithm patterns, system design, and language nuances.',
        url: 'https://developer.mozilla.org/'
      },
      {
        title: 'System Design Primer',
        type: 'Course',
        description: 'In-depth breakdown of scalability, load balancing, caching, and database sharding.',
        url: 'https://github.com/donnemartin/system-design-primer'
      },
      {
        title: 'Behavioral Interview STAR Technique',
        type: 'Article',
        description: 'Guide on structuring impactful answers to leadership and problem-solving behavioral questions.',
        url: 'https://www.google.com/about/careers/'
      }
    ]
  };
}

startServer();
