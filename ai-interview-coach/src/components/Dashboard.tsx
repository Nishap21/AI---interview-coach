import React, { useState } from 'react';
import { Interview } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Award, 
  BrainCircuit, 
  MessageSquareText, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Trash2, 
  RotateCcw, 
  FileText,
  Filter,
  Sparkles,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';

interface DashboardProps {
  interviews: Interview[];
  onStartNew: () => void;
  onViewFeedback: (interview: Interview) => void;
  onDeleteInterview: (interviewId: string) => void;
  isLoading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  interviews,
  onStartNew,
  onViewFeedback,
  onDeleteInterview,
  isLoading
}) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('All');
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState('All');

  // Compute Aggregate Stats
  const completedInterviews = interviews.filter(i => i.status === 'completed');
  const totalCompleted = completedInterviews.length;

  const avgOverall = totalCompleted > 0
    ? Math.round(completedInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) / totalCompleted)
    : 0;

  const avgTech = totalCompleted > 0
    ? Math.round(completedInterviews.reduce((acc, i) => acc + (i.technicalScore || 0), 0) / totalCompleted)
    : 0;

  const avgComm = totalCompleted > 0
    ? Math.round(completedInterviews.reduce((acc, i) => acc + (i.communicationScore || 0), 0) / totalCompleted)
    : 0;

  // Filtered Interviews
  const filteredInterviews = interviews.filter(i => {
    const matchesSearch = 
      i.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.difficulty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.experienceLevel.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = selectedRoleFilter === 'All' || i.role === selectedRoleFilter;
    const matchesDifficulty = selectedDifficultyFilter === 'All' || i.difficulty === selectedDifficultyFilter;

    return matchesSearch && matchesRole && matchesDifficulty;
  });

  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800';
      case 'hard':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'text-slate-400 dark:text-slate-500';
    if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-black text-white p-8 sm:p-10 border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 top-0 w-56 h-56 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 text-xs font-bold border border-cyan-500/30 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              IMMERSIVE INTERVIEW SIMULATION
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-white to-indigo-300">{user?.name || 'Candidate'}</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Target Role: <span className="font-semibold text-cyan-400">{user?.targetRole || 'Software Engineer'}</span>. Practice technical & HR interview scenarios powered by Gemini AI with live real-time evaluations.
            </p>
          </div>

          <button
            onClick={onStartNew}
            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white font-bold rounded-2xl shadow-[0_10px_25px_-5px_rgba(79,70,229,0.5)] active:scale-[0.98] transition-all whitespace-nowrap text-sm sm:text-base cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Initialize AI Coach
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Interviews */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Completed</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">{totalCompleted}</p>
          </div>
        </div>

        {/* Avg Overall Score */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Success Rating</p>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className={`text-2xl font-extrabold ${getScoreColor(avgOverall)}`}>
                {avgOverall ? `${avgOverall}%` : 'N/A'}
              </span>
              {avgOverall >= 80 && <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/30 px-1.5 py-0.5 rounded-md">High</span>}
            </div>
          </div>
        </div>

        {/* Avg Technical Score */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 dark:text-cyan-400 flex items-center justify-center font-bold">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Technical Depth</p>
            <p className={`text-2xl font-extrabold mt-0.5 ${getScoreColor(avgTech)}`}>
              {avgTech ? `${avgTech}%` : 'N/A'}
            </p>
          </div>
        </div>

        {/* Avg Comm Score */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-500 dark:text-purple-400 flex items-center justify-center font-bold">
            <MessageSquareText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Communication</p>
            <p className={`text-2xl font-extrabold mt-0.5 ${getScoreColor(avgComm)}`}>
              {avgComm ? `${avgComm}%` : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* History Section Controls */}
      <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Recent Practice Sessions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Review scores, strengths, weaknesses, and comprehensive AI evaluation feedback
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search sessions..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Role Filter */}
            <select
              value={selectedRoleFilter}
              onChange={e => setSelectedRoleFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All" className="dark:bg-slate-900">All Roles</option>
              <option value="Python Developer" className="dark:bg-slate-900">Python Developer</option>
              <option value="Data Analyst" className="dark:bg-slate-900">Data Analyst</option>
              <option value="AI Engineer" className="dark:bg-slate-900">AI Engineer</option>
              <option value="Software Engineer" className="dark:bg-slate-900">Software Engineer</option>
            </select>

            {/* Difficulty Filter */}
            <select
              value={selectedDifficultyFilter}
              onChange={e => setSelectedDifficultyFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All" className="dark:bg-slate-900">All Difficulties</option>
              <option value="Easy" className="dark:bg-slate-900">Easy</option>
              <option value="Medium" className="dark:bg-slate-900">Medium</option>
              <option value="Hard" className="dark:bg-slate-900">Hard</option>
            </select>
          </div>
        </div>

        {/* Interview Items List */}
        {isLoading ? (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs">Loading simulation records...</p>
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="py-16 text-center bg-white/40 dark:bg-black/20 rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
            <FileText className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No session records found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {searchTerm || selectedRoleFilter !== 'All' || selectedDifficultyFilter !== 'All'
                ? 'Try adjusting your search query or filters.'
                : 'Get started by configuring your first AI-guided interview session.'}
            </p>
            <button
              onClick={onStartNew}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              Start New Session
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInterviews.map(item => (
              <div
                key={item.id}
                className="bg-white/60 dark:bg-white/[0.02] p-5 rounded-2xl border border-slate-200/80 dark:border-white/5 hover:border-indigo-500/40 dark:hover:border-cyan-500/40 transition-all flex flex-col justify-between group shadow-xs hover:shadow-lg backdrop-blur-md"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-cyan-400 transition-colors">
                        {item.role}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        {item.experienceLevel} Level • {item.questionCount} Questions
                      </p>
                    </div>

                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getDifficultyColor(item.difficulty)}`}>
                      {item.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.round((item.durationSeconds || 0) / 60)} mins
                    </div>
                  </div>

                  {/* Score pill */}
                  <div className="bg-slate-50 dark:bg-black/40 p-3 rounded-xl border border-slate-200/60 dark:border-white/5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Overall Score</span>
                    <span className={`text-base font-extrabold ${getScoreColor(item.overallScore)}`}>
                      {item.overallScore !== undefined ? `${item.overallScore}/100` : 'In Progress'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-4 mt-2">
                  <button
                    onClick={() => onViewFeedback(item)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    View Report
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteInterview(item.id)}
                    title="Delete interview record"
                    className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
