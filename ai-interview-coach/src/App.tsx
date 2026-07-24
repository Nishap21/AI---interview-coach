import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { InterviewSetup } from './components/InterviewSetup';
import { ActiveInterview } from './components/ActiveInterview';
import { FeedbackReport } from './components/FeedbackReport';
import { AuthModal } from './components/AuthModal';
import { Interview } from './types';

function MainApp() {
  const { user, token, isLoading: isAuthLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'setup' | 'active_interview' | 'feedback_report' | 'history'>('dashboard');
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activeInterview, setActiveInterview] = useState<Interview | null>(null);
  const [selectedFeedbackInterview, setSelectedFeedbackInterview] = useState<Interview | null>(null);
  
  const [isInterviewsLoading, setIsInterviewsLoading] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Fetch interviews list when user or token changes
  const fetchInterviews = async () => {
    if (!token) {
      setInterviews([]);
      return;
    }
    setIsInterviewsLoading(true);
    try {
      const res = await fetch('/api/interviews', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setInterviews(data);
      }
    } catch (err) {
      console.error('Error fetching interview history:', err);
    } finally {
      setIsInterviewsLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [token]);

  const handleSelectTab = (tab: 'dashboard' | 'setup' | 'history') => {
    if ((tab === 'setup' || tab === 'history') && !user) {
      setIsAuthModalOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handleStartNewInterview = () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setActiveTab('setup');
  };

  const handleInterviewGenerated = (newInterview: Interview) => {
    setActiveInterview(newInterview);
    setActiveTab('active_interview');
  };

  const handleInterviewFinished = (updatedInterview: Interview) => {
    setActiveInterview(null);
    setSelectedFeedbackInterview(updatedInterview);
    setActiveTab('feedback_report');
    fetchInterviews();
  };

  const handleViewFeedback = (interview: Interview) => {
    setSelectedFeedbackInterview(interview);
    setActiveTab('feedback_report');
  };

  const handleDeleteInterview = async (interviewId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/interviews/${interviewId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        setInterviews(prev => prev.filter(i => i.id !== interviewId));
      }
    } catch (err) {
      console.error('Error deleting interview:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050608] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans relative overflow-hidden">
      
      {/* Background Ambient Glows for Immersive UI */}
      <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-900/20 dark:bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[450px] h-[450px] bg-cyan-900/15 dark:bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Navbar */}
      <div className="relative z-20">
        <Navbar
          activeTab={activeTab === 'active_interview' || activeTab === 'feedback_report' ? 'setup' : activeTab}
          onSelectTab={handleSelectTab}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />
      </div>

      {/* Main Content Area */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === 'dashboard' && (
          <Dashboard
            interviews={interviews}
            onStartNew={handleStartNewInterview}
            onViewFeedback={handleViewFeedback}
            onDeleteInterview={handleDeleteInterview}
            isLoading={isInterviewsLoading}
          />
        )}

        {activeTab === 'history' && (
          <Dashboard
            interviews={interviews}
            onStartNew={handleStartNewInterview}
            onViewFeedback={handleViewFeedback}
            onDeleteInterview={handleDeleteInterview}
            isLoading={isInterviewsLoading}
          />
        )}

        {activeTab === 'setup' && (
          <InterviewSetup
            token={token}
            onStartInterview={handleInterviewGenerated}
          />
        )}

        {activeTab === 'active_interview' && activeInterview && (
          <ActiveInterview
            interview={activeInterview}
            token={token}
            onFinishInterview={handleInterviewFinished}
            onCancel={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'feedback_report' && selectedFeedbackInterview && (
          <FeedbackReport
            interview={selectedFeedbackInterview}
            onRetake={() => setActiveTab('setup')}
            onBackToDashboard={() => setActiveTab('dashboard')}
          />
        )}

      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
