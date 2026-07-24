import React, { useEffect, useState } from 'react';
import { Interview } from '../types';
import { generateFeedbackPDF } from '../utils/pdfGenerator';
import confetti from 'canvas-confetti';
import { 
  Award, 
  BrainCircuit, 
  MessageSquare, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  BookOpen, 
  Copy, 
  Download, 
  RotateCcw, 
  LayoutDashboard, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink,
  Sparkles,
  Check
} from 'lucide-react';

interface FeedbackReportProps {
  interview: Interview;
  onRetake: () => void;
  onBackToDashboard: () => void;
}

export const FeedbackReport: React.FC<FeedbackReportProps> = ({
  interview,
  onRetake,
  onBackToDashboard
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState<number | null>(0);

  const feedback = interview.feedback;
  const questions = interview.questions || [];

  // Trigger celebration confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err) {
      // Ignored if confetti fails in canvas-free env
    }
  }, []);

  const handleCopyFeedback = () => {
    if (!feedback) return;

    const text = `
AI INTERVIEW COACH - PERFORMANCE REPORT
Job Role: ${interview.role} (${interview.experienceLevel})
Difficulty: ${interview.difficulty}
Overall Score: ${interview.overallScore || 0}/100
Technical Score: ${interview.technicalScore || 0}/100
Communication Score: ${interview.communicationScore || 0}/100

STRENGTHS:
${(feedback.strengths || []).map(s => `• ${s}`).join('\n')}

AREAS FOR GROWTH:
${(feedback.weaknesses || []).map(w => `• ${w}`).join('\n')}

ACTIONABLE IMPROVEMENTS:
${(feedback.suggestedImprovements || []).map(i => `• ${i}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getScoreBadgeColor = (score?: number) => {
    if (!score) return 'text-slate-400 bg-slate-100 dark:bg-white/5 border-white/10';
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn py-4">
      
      {/* Header Banner */}
      <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> SIMULATION EVALUATION COMPLETE
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {interview.role} Performance Report
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Seniority: {interview.experienceLevel} • Difficulty: {interview.difficulty} • Duration: {Math.round((interview.durationSeconds || 0) / 60)} mins
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyFeedback}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Summary'}
            </button>

            <button
              onClick={() => generateFeedbackPDF(interview)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white text-xs font-bold shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF Report
            </button>
          </div>
        </div>

        {/* Score Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-white/5">
          
          {/* Overall Score */}
          <div className="bg-slate-50 dark:bg-black/40 p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Overall Rating</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {interview.overallScore || 0}<span className="text-sm font-normal text-slate-400">/100</span>
              </p>
            </div>
          </div>

          {/* Technical Depth */}
          <div className="bg-slate-50 dark:bg-black/40 p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(79,70,229,0.4)]">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Technical Depth</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {interview.technicalScore || 0}<span className="text-sm font-normal text-slate-400">/100</span>
              </p>
            </div>
          </div>

          {/* Communication */}
          <div className="bg-slate-50 dark:bg-black/40 p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-lg shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Communication</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {interview.communicationScore || 0}<span className="text-sm font-normal text-slate-400">/100</span>
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Key Highlights: Strengths & Weaknesses Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <h3 className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            Key Strengths
          </h3>

          <ul className="space-y-2.5">
            {(feedback?.strengths || []).map((str, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <h3 className="text-base font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Areas for Growth
          </h3>

          <ul className="space-y-2.5">
            {(feedback?.weaknesses || []).map((weak, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Suggested Improvements Checklist */}
      {feedback?.suggestedImprovements && feedback.suggestedImprovements.length > 0 && (
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Suggested Action Plan
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {feedback.suggestedImprovements.map((tip, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question-by-Question Evaluation Breakdown */}
      <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
          Question-by-Question AI Review
        </h3>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const isExpanded = expandedQuestionIdx === idx;
            const qEval = feedback?.questionEvaluations?.find(e => e.questionIndex === q.questionIndex);

            return (
              <div
                key={q.id || idx}
                className="border border-slate-200/80 dark:border-white/5 rounded-2xl overflow-hidden transition-all bg-slate-50/50 dark:bg-white/[0.02]"
              >
                {/* Accordion Header */}
                <div
                  onClick={() => setExpandedQuestionIdx(isExpanded ? null : idx)}
                  className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-100/60 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-black/50 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 font-extrabold text-xs flex items-center justify-center shrink-0">
                      Q{idx + 1}
                    </span>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1">
                      {q.questionText}
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {qEval?.score !== undefined && (
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${getScoreBadgeColor(qEval.score)}`}>
                        {qEval.score}/100
                      </span>
                    )}
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {/* Accordion Expanded Details */}
                {isExpanded && (
                  <div className="p-4 border-t border-slate-200/60 dark:border-white/5 space-y-4 bg-white dark:bg-black/40 text-xs leading-relaxed">
                    
                    {/* User's Answer */}
                    <div className="space-y-1">
                      <span className="font-extrabold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">
                        Your Submitted Response
                      </span>
                      <p className="p-3 rounded-xl bg-slate-50 dark:bg-black/50 text-slate-800 dark:text-slate-200 font-mono text-xs whitespace-pre-wrap border border-slate-200/60 dark:border-white/5">
                        {q.userAnswer || 'No response provided.'}
                      </p>
                    </div>

                    {/* AI Feedback */}
                    {qEval?.feedback && (
                      <div className="space-y-1">
                        <span className="font-extrabold text-cyan-400 uppercase text-[10px] tracking-wider">
                          AI Feedback & Commentary
                        </span>
                        <p className="p-3 rounded-xl bg-cyan-950/20 text-cyan-200 border border-cyan-500/20">
                          {qEval.feedback}
                        </p>
                      </div>
                    )}

                    {/* Model Ideal Answer */}
                    {(qEval?.modelAnswer || q.sampleAnswer) && (
                      <div className="space-y-1">
                        <span className="font-extrabold text-emerald-400 uppercase text-[10px] tracking-wider">
                          Exemplary Model Answer Key
                        </span>
                        <p className="p-3 rounded-xl bg-emerald-950/20 text-slate-200 border border-emerald-500/20 font-sans">
                          {qEval?.modelAnswer || q.sampleAnswer}
                        </p>
                      </div>
                    )}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommended Learning Resources */}
      {feedback?.recommendedResources && feedback.recommendedResources.length > 0 && (
        <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Recommended Learning Resources
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {feedback.recommendedResources.map((res, idx) => (
              <a
                key={idx}
                href={res.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02] hover:border-cyan-500/40 transition-all flex items-start justify-between gap-3 group cursor-pointer"
              >
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    {res.type}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-cyan-400 transition-colors">
                    {res.title}
                  </h4>
                  {res.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {res.description}
                    </p>
                  )}
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Footer Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBackToDashboard}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          Back to Dashboard
        </button>

        <button
          onClick={onRetake}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-700 hover:to-cyan-600 text-white font-extrabold text-xs shadow-[0_10px_25px_-5px_rgba(79,70,229,0.5)] active:scale-[0.98] transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Practice Session
        </button>
      </div>

    </div>
  );
};
