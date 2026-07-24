import React, { useState, useEffect, useRef } from 'react';
import { Interview, Question } from '../types';
import { 
  Clock, 
  Pause, 
  Play, 
  Mic, 
  MicOff, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Sparkles, 
  Code, 
  BrainCircuit, 
  MessageSquare,
  Send,
  AlertCircle,
  HelpCircle,
  Terminal,
  Volume2
} from 'lucide-react';

interface ActiveInterviewProps {
  interview: Interview;
  token: string | null;
  onFinishInterview: (updatedInterview: Interview) => void;
  onCancel: () => void;
}

export const ActiveInterview: React.FC<ActiveInterviewProps> = ({
  interview,
  token,
  onFinishInterview,
  onCancel
}) => {
  const questions = interview.questions || [];
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // Answers state mapped by question ID or index
  const [answers, setAnswers] = useState<Record<string, { userAnswer: string; timeSpentSeconds: number }>>({});
  
  // Timers
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const [questionSeconds, setQuestionSeconds] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Voice recording
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];

  // Global & Per-Question Timers
  useEffect(() => {
    if (isPaused || isSubmitting) return;

    const interval = setInterval(() => {
      setTotalSeconds(prev => prev + 1);
      setQuestionSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, isSubmitting]);

  // Reset per-question timer when switching questions
  useEffect(() => {
    setQuestionSeconds(0);
  }, [currentIndex]);

  // Handle Speech Recognition setup if supported by browser
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const reco = new SpeechRecognition();
        reco.continuous = true;
        reco.interimResults = true;
        reco.lang = 'en-US';

        reco.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (transcript.trim() && currentQuestion) {
            setAnswers(prev => {
              const prevAns = prev[currentQuestion.id]?.userAnswer || '';
              return {
                ...prev,
                [currentQuestion.id]: {
                  userAnswer: prevAns ? `${prevAns} ${transcript}` : transcript,
                  timeSpentSeconds: (prev[currentQuestion.id]?.timeSpentSeconds || 0) + questionSeconds
                }
              };
            });
          }
        };

        reco.onerror = (err: any) => {
          console.error('Speech recognition error:', err);
          setIsRecording(false);
        };

        reco.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = reco;
      }
    }
  }, [currentQuestion, questionSeconds]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser. You can type your response.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleAnswerChange = (val: string) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: {
        userAnswer: val,
        timeSpentSeconds: (prev[currentQuestion.id]?.timeSpentSeconds || 0) + 1
      }
    }));
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmitInterview = async () => {
    if (isSubmitting) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/interviews/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          interviewId: interview.id,
          durationSeconds: totalSeconds,
          answersMap: answers
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit interview answers');
      }

      onFinishInterview(data);
    } catch (err: any) {
      console.error('Submit interview error:', err);
      setSubmitError(err.message || 'Error submitting answers');
      setIsSubmitting(false);
    }
  };

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);
  const currentAnswerText = currentQuestion ? (answers[currentQuestion.id]?.userAnswer || '') : '';

  if (isSubmitting) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-6 text-center space-y-6 animate-fadeIn">
        <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-950/80 rounded-3xl flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400 shadow-lg border border-indigo-200 dark:border-indigo-800">
          <Sparkles className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            AI Evaluating Your Answers...
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Gemini is analyzing technical accuracy, communication depth, strengths, and generating personalized learning recommendations.
          </p>
        </div>

        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden max-w-md mx-auto">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full animate-pulse" style={{ width: '85%' }} />
        </div>

        <p className="text-xs text-slate-400 font-mono">Please do not close this window</p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="p-8 text-center text-slate-500">
        No question loaded. <button onClick={onCancel} className="text-indigo-600 underline">Return to Dashboard</button>
      </div>
    );
  }

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Coding':
        return { bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30', icon: Code };
      case 'HR':
        return { bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: MessageSquare };
      default:
        return { bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30', icon: BrainCircuit };
    }
  };

  const badgeInfo = getCategoryBadge(currentQuestion.category);
  const CategoryIcon = badgeInfo.icon;

  if (isSubmitting) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-6 text-center space-y-6 animate-fadeIn">
        <div className="w-20 h-20 bg-indigo-950/80 rounded-3xl flex items-center justify-center mx-auto text-cyan-400 shadow-[0_0_30px_rgba(79,70,229,0.5)] border border-cyan-500/30">
          <Sparkles className="w-10 h-10 animate-pulse text-cyan-300" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            AI Evaluating Your Answers...
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            Gemini AI is examining technical accuracy, communication clarity, strengths, weaknesses, and formulating personalized coaching feedback.
          </p>
        </div>

        <div className="w-full bg-slate-200 dark:bg-black/40 rounded-full h-3 overflow-hidden max-w-md mx-auto border border-white/10">
          <div className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-600 h-full rounded-full animate-pulse" style={{ width: '85%' }} />
        </div>

        <p className="text-xs text-slate-400 font-mono">Please wait while evaluation completes...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn py-4">
      
      {/* Top Header: Progress & Timer */}
      <div className="bg-white/80 dark:bg-white/[0.03] p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Question Count & Badge */}
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-black/40 text-slate-900 dark:text-white font-extrabold text-sm border border-slate-200 dark:border-white/10">
              Q {currentIndex + 1} of {questions.length}
            </span>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${badgeInfo.bg}`}>
              <CategoryIcon className="w-3.5 h-3.5" />
              {currentQuestion.category} Question
            </span>
          </div>

          {/* Timers */}
          <div className="flex items-center gap-3">
            {/* Total Elapsed */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Total: <span className="font-mono font-bold text-slate-900 dark:text-white">{formatTime(totalSeconds)}</span></span>
            </div>

            {/* Pause / Resume */}
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title={isPaused ? 'Resume Timer' : 'Pause Timer'}
            >
              {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-black/40 rounded-full h-2 overflow-hidden border border-white/5">
          <div
            className="bg-gradient-to-r from-indigo-500 via-indigo-400 to-cyan-400 h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(79,70,229,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

      </div>

      {submitError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-bold">
          ⚠️ {submitError}
        </div>
      )}

      {/* Main Question Card */}
      <div className="bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-lg space-y-6">
        
        {/* Question Text */}
        <div className="space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">
            {currentQuestion.questionText}
          </h2>

          {currentQuestion.category === 'Coding' && currentQuestion.codeStarter && (
            <div className="rounded-2xl bg-[#08090d] text-slate-100 p-4 font-mono text-xs overflow-x-auto border border-white/10 space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-slate-400 text-[10px] pb-2 border-b border-white/10">
                <span className="flex items-center gap-1"><Terminal className="w-3.5 h-3.5 text-cyan-400" /> Starter Code Template</span>
                <button
                  type="button"
                  onClick={() => handleAnswerChange(currentQuestion.codeStarter || '')}
                  className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 text-cyan-300 border border-cyan-500/30 rounded-lg text-[10px] font-sans transition-all cursor-pointer"
                >
                  Copy to Answer Box
                </button>
              </div>
              <pre className="text-cyan-300">{currentQuestion.codeStarter}</pre>
            </div>
          )}
        </div>

        {/* Answer Input Area */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span>Your Response</span>
              <span className="text-slate-400 font-normal">({currentAnswerText.split(/\s+/).filter(Boolean).length} words)</span>
            </label>

            {/* Voice Dictation Button */}
            <button
              type="button"
              onClick={toggleRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isRecording
                  ? 'bg-rose-500 text-white animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.5)]'
                  : 'bg-cyan-500/10 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/20'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  Recording... Click to Stop
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-cyan-400" />
                  Voice Dictation
                </>
              )}
            </button>
          </div>

          <textarea
            rows={currentQuestion.category === 'Coding' ? 10 : 6}
            placeholder={
              currentQuestion.category === 'Coding'
                ? "Write your code implementation or step-by-step logic here..."
                : "Type your response clearly. Focus on technical accuracy, structure, and STAR examples..."
            }
            value={currentAnswerText}
            onChange={e => handleAnswerChange(e.target.value)}
            className="w-full p-4 text-xs sm:text-sm rounded-2xl bg-slate-50 dark:bg-black/50 border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono leading-relaxed"
          />
        </div>

        {/* Bottom Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-white/5">
          
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-3">
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-all cursor-pointer"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitInterview}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                Finish & Submit Interview
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
