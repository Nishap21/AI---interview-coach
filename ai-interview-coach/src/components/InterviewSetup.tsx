import React, { useState } from 'react';
import { JobRole, ExperienceLevel, DifficultyLevel, Interview } from '../types';
import { 
  Briefcase, 
  Layers, 
  Gauge, 
  HelpCircle, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Bot,
  Code,
  Terminal,
  Cpu,
  LineChart,
  Globe
} from 'lucide-react';

interface InterviewSetupProps {
  onStartInterview: (interview: Interview) => void;
  token: string | null;
}

const ROLES: Array<{ title: JobRole; icon: any; description: string }> = [
  { title: 'Python Developer', icon: Terminal, description: 'Core Python, Asyncio, Django/FastAPI, Data structures' },
  { title: 'Data Analyst', icon: LineChart, description: 'SQL queries, Data visualization, Statistics, Pandas' },
  { title: 'AI Engineer', icon: Cpu, description: 'LLMs, PyTorch, Embeddings, RAG, ML Pipeline optimization' },
  { title: 'Software Engineer', icon: Code, description: 'System design, OOP, Algorithms, Clean code patterns' },
  { title: 'Frontend Engineer', icon: Globe, description: 'React, TypeScript, Web performance, UI State architecture' },
  { title: 'Full Stack Engineer', icon: Briefcase, description: 'REST APIs, Database design, Frontend-Backend integration' }
];

const EXPERIENCE_LEVELS: Array<{ level: ExperienceLevel; sub: string }> = [
  { level: 'Fresher', sub: 'Recent Graduate / Entry' },
  { level: 'Junior', sub: '1-2 Years Experience' },
  { level: 'Mid-Level', sub: '3-5 Years Experience' },
  { level: 'Senior', sub: '5+ Years / Lead Tech' }
];

const DIFFICULTIES: Array<{ diff: DifficultyLevel; color: string; desc: string }> = [
  { diff: 'Easy', color: 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', desc: 'Fundamentals & straightforward scenarios' },
  { diff: 'Medium', color: 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400', desc: 'Real-world problem solving & trade-offs' },
  { diff: 'Hard', color: 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400', desc: 'Complex system design & edge case logic' }
];

export const InterviewSetup: React.FC<InterviewSetupProps> = ({ onStartInterview, token }) => {
  const [role, setRole] = useState<JobRole>('Python Developer');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Junior');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium');
  const [questionCount, setQuestionCount] = useState<number>(5);
  
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/interviews/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          role,
          experienceLevel,
          difficulty,
          questionCount
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate interview questions');
      }

      onStartInterview(data);
    } catch (err: any) {
      console.error('Interview setup error:', err);
      setError(err.message || 'Server error while generating questions');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn py-4">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> CONFIGURE AI SIMULATOR
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Tailor Your AI Interview Session
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Select target role, seniority tier, and question volume. Gemini AI creates bespoke technical, HR, and coding questions formatted for realistic candidate evaluation.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-bold">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Step 1: Role Selection */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-extrabold text-lg">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-sm font-extrabold shadow-[0_0_15px_rgba(79,70,229,0.4)]">1</div>
            <span>Select Target Job Role</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ROLES.map(r => {
              const Icon = r.icon;
              const isSelected = role === r.title;
              return (
                <div
                  key={r.title}
                  onClick={() => setRole(r.title)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 relative ${
                    isSelected
                      ? 'border-cyan-500 bg-indigo-950/40 dark:bg-indigo-950/50 shadow-md ring-2 ring-cyan-500/40'
                      : 'border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white shadow-xs' : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-cyan-400" />}
                  </div>

                  <div>
                    <h3 className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-900 dark:text-slate-200'}`}>{r.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{r.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Experience Level */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-extrabold text-lg">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-sm font-extrabold shadow-[0_0_15px_rgba(79,70,229,0.4)]">2</div>
            <span>Seniority Level</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {EXPERIENCE_LEVELS.map(exp => {
              const isSelected = experienceLevel === exp.level;
              return (
                <div
                  key={exp.level}
                  onClick={() => setExperienceLevel(exp.level)}
                  className={`p-4 rounded-2xl border text-center transition-all cursor-pointer space-y-1 ${
                    isSelected
                      ? 'border-cyan-500 bg-indigo-950/40 dark:bg-indigo-950/50 ring-2 ring-cyan-500/40 font-bold'
                      : 'border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <p className={`text-sm ${isSelected ? 'text-cyan-300 font-extrabold' : 'text-slate-800 dark:text-slate-200 font-medium'}`}>
                    {exp.level}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{exp.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Difficulty & Question Count */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Difficulty */}
          <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
            <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-extrabold text-base">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xs font-extrabold">3</div>
              <span>Session Difficulty</span>
            </div>

            <div className="space-y-2.5">
              {DIFFICULTIES.map(d => {
                const isSelected = difficulty === d.diff;
                return (
                  <div
                    key={d.diff}
                    onClick={() => setDifficulty(d.diff)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? `${d.color} ring-2 ring-cyan-500/40 font-bold`
                        : 'border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{d.diff}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{d.desc}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Count */}
          <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-extrabold text-base">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xs font-extrabold">4</div>
                <span>Question Volume</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[5, 10, 15].map(cnt => {
                  const isSelected = questionCount === cnt;
                  return (
                    <button
                      type="button"
                      key={cnt}
                      onClick={() => setQuestionCount(cnt)}
                      className={`py-3.5 rounded-2xl border font-extrabold text-center text-sm transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-500 bg-gradient-to-tr from-indigo-600 to-cyan-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/30 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {cnt} Qs
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-black/40 p-3.5 rounded-2xl border border-slate-200/60 dark:border-white/5">
                💡 <span className="font-semibold text-slate-700 dark:text-slate-300">Composition:</span> Automatically blends technical depth, HR & behavioral scenarios, and coding logic tailored for <span className="font-semibold text-cyan-400">{role}</span>.
              </p>
            </div>

            {/* Launch Action */}
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full mt-4 py-4 px-6 bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-700 hover:to-cyan-600 text-white font-extrabold rounded-2xl shadow-[0_10px_25px_-5px_rgba(79,70,229,0.5)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm sm:text-base disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Bespoke Questions...
                </>
              ) : (
                <>
                  <Bot className="w-5 h-5 text-cyan-300" />
                  Launch AI Simulation
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>

        </div>

      </form>
    </div>
  );
};
