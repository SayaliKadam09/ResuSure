import React, { useEffect, useMemo, useState } from 'react';
import { Microscope, ShieldAlert, Swords } from 'lucide-react';
import { AI_SLOP_RESUME } from './data/sampleResumes';
import { analyzeResume } from './utils/analyzer';
import { Navbar, WorkspaceTab } from './components/Navbar';
import { Hero } from './components/Hero';
import { AuditXRayTab } from './components/AuditXRayTab';
import { RecruiterArenaTab } from './components/RecruiterArenaTab';
import { DefenseDrillTab } from './components/DefenseDrillTab';
import { Footer, MethodologySection } from './components/MethodologySection';

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('xray');
  const [resumeText, setResumeText] = useState<string>(AI_SLOP_RESUME);
  const [theme, setTheme] = useState<'normal' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('veriproof-theme') === 'dark' ? 'dark' : 'normal';
    }
    return 'normal';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('veriproof-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'normal' ? 'dark' : 'normal'));
  };

  const audit = useMemo(() => analyzeResume(resumeText), [resumeText]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    scrollToId('workspace');
  };

  const handleTryDemo = () => {
    if (!resumeText.trim()) {
      setResumeText(AI_SLOP_RESUME);
    }
    setActiveTab('xray');
    scrollToId('workspace');
  };

  const tabs: { id: WorkspaceTab; label: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: 'xray',
      label: 'Authenticity X-Ray',
      subtitle: 'PDF Audit • Signal Score • Bullet Rewrites',
      icon: Microscope,
    },
    {
      id: 'arena',
      label: 'Recruiter Arena',
      subtitle: 'Side-by-Side Candidate Signal Duel',
      icon: Swords,
    },
    {
      id: 'drill',
      label: '30s Defense Drill',
      subtitle: '5 Trap Questions • Credibility Grader',
      icon: ShieldAlert,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F6F8FF] via-[#F9FAFF] to-[#EEF2FF] text-slate-900 transition-colors duration-200 dark:from-[#070B19] dark:via-[#0B1124] dark:to-[#070B19] dark:text-slate-100">
      <Navbar
        activeTab={activeTab}
        onNavigateTab={handleNavigateTab}
        onScrollToSection={scrollToId}
        onTryDemo={handleTryDemo}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        <Hero onSelectTab={handleNavigateTab} />

        {/* Interactive Core Workspace */}
        <section id="workspace" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {/* 3-Tab Switcher */}
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    isActive
                      ? 'border-indigo-500 bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-[0_12px_28px_-6px_rgba(79,70,229,0.45)]'
                      : 'border-indigo-100 bg-white/95 text-slate-800 shadow-sm hover:border-indigo-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-900'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isActive
                        ? 'border-white/30 bg-white/20 text-white'
                        : 'border-indigo-100 bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className={`font-heading text-base tracking-wide ${isActive ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                      {tab.label}
                    </div>
                    <div className={`truncate text-xs sm:text-[13px] ${isActive ? 'text-indigo-50' : 'text-slate-500 dark:text-slate-400'}`}>
                      {tab.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Workspace Content */}
          <div key={activeTab} className="animate-fade-slide">
            {activeTab === 'xray' && (
              <AuditXRayTab
                resumeText={resumeText}
                onChangeResume={setResumeText}
                audit={audit}
                onLaunchDrill={() => setActiveTab('drill')}
              />
            )}
            {activeTab === 'arena' && <RecruiterArenaTab />}
            {activeTab === 'drill' && <DefenseDrillTab audit={audit} />}
          </div>
        </section>

        <MethodologySection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
