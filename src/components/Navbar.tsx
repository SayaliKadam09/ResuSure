import React from 'react';
import { BookOpen, Microscope, Moon, Radar, ShieldAlert, ShieldCheck, Sparkles, Sun, Swords } from 'lucide-react';
import { DropdownOption, InteractiveDropdown } from './InteractiveDropdown';

export type WorkspaceTab = 'xray' | 'arena' | 'drill';

interface NavbarProps {
  activeTab: WorkspaceTab;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onScrollToSection: (sectionId: string) => void;
  onTryDemo: () => void;
  theme: 'normal' | 'dark';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigateTab,
  onScrollToSection,
  onTryDemo,
  theme,
  onToggleTheme,
}) => {
  const toolOptions: DropdownOption[] = [
    {
      id: 'xray',
      label: 'Authenticity X-Ray',
      description: 'Upload a PDF resume to expose AI fluff and verify engineering proof.',
      badge: 'PDF Audit',
      badgeClass: 'bg-cyan-100 text-cyan-700',
      icon: Microscope,
      iconClass: 'text-indigo-600',
    },
    {
      id: 'arena',
      label: 'Recruiter Arena',
      description: 'Compare two candidates side-by-side on metric density & depth.',
      badge: 'Head-to-Head',
      badgeClass: 'bg-violet-100 text-violet-700',
      icon: Swords,
      iconClass: 'text-violet-600',
    },
    {
      id: 'drill',
      label: '30s Defense Drill',
      description: 'Stress-test your 5 boldest claims against live trap questions.',
      badge: '5 Traps',
      badgeClass: 'bg-amber-100 text-amber-800',
      icon: ShieldAlert,
      iconClass: 'text-amber-600',
    },
    {
      id: 'methodology',
      label: 'How Scoring Works',
      description: 'Inspect the deterministic signal-to-noise formula and rules.',
      badge: '<10ms',
      badgeClass: 'bg-emerald-100 text-emerald-700',
      icon: BookOpen,
      iconClass: 'text-emerald-600',
    },
  ];

  const handleSelectTool = (id: string) => {
    if (id === 'methodology') {
      onScrollToSection('methodology');
      return;
    }
    onNavigateTab(id as WorkspaceTab);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-indigo-100 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-slate-900 transition-transform duration-200 hover:scale-[1.01] dark:text-slate-100"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 shadow-md shadow-indigo-500/25">
              <ShieldCheck className="h-5 w-5 text-white" />
              <Radar className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-white p-0.5 text-indigo-600 shadow-sm" />
            </div>
            <div>
              <span className="font-heading text-xl tracking-wide text-slate-900 dark:text-slate-100 sm:text-2xl">
                Resu
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
                  Sure
                </span>
              </span>
            </div>
          </a>

          <span className="hidden items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-700 md:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500" />
            Zero-API Client Engine
          </span>
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => onNavigateTab('xray')}
            className={`rounded-lg px-3 py-1.5 text-[15px] font-medium transition-all duration-200 ${
              activeTab === 'xray'
                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Audit X-Ray
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('arena')}
            className={`rounded-lg px-3 py-1.5 text-[15px] font-medium transition-all duration-200 ${
              activeTab === 'arena'
                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Recruiter Arena
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('drill')}
            className={`rounded-lg px-3 py-1.5 text-[15px] font-medium transition-all duration-200 ${
              activeTab === 'drill'
                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Defense Drill
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('methodology')}
            className="rounded-lg px-3 py-1.5 text-[15px] font-medium text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900"
          >
            How It Works
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Normal Theme' : 'Switch to Dark Theme'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800 sm:text-sm"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Normal</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <InteractiveDropdown
            triggerLabel="Audit Tools"
            options={toolOptions}
            selectedId={activeTab}
            onSelect={handleSelectTool}
            align="right"
            menuHeader="Switch Workspace Mode"
            buttonClassName="py-2"
          />

          <button
            type="button"
            onClick={onTryDemo}
            className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:inline-flex sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            Run Live X-Ray
          </button>
        </div>
      </div>
    </header>
  );
};
