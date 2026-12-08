import React from 'react';
import { ArrowDownRight, Cpu, Lock, Swords, Zap } from 'lucide-react';
import { WorkspaceTab } from './Navbar';

interface HeroProps {
  onSelectTab: (tab: WorkspaceTab) => void;
}

export const Hero: React.FC<HeroProps> = ({ onSelectTab }) => {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-indigo-100 bg-gradient-to-b from-indigo-50/90 via-white to-[#F6F8FF] pb-10 pt-10 sm:pb-12 sm:pt-12"
    >
      <div className="cyber-grid pointer-events-none absolute inset-0 opacity-90" />
      <div className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -top-12 left-1/3 h-56 w-[24rem] -translate-x-1/2 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -top-12 left-2/3 h-56 w-[24rem] -translate-x-1/2 rounded-full bg-fuchsia-400/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm sm:text-sm">
            <span className="rounded bg-gradient-to-r from-indigo-600 to-cyan-500 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              Campus × Industry
            </span>
            <span>Proof-of-Work Resume Intelligence</span>
          </div>

          <h1 className="font-heading text-4xl font-normal tracking-wide text-slate-900 sm:text-5xl lg:text-[3.75rem] lg:leading-[1.14]">
            Stop Hiring ChatGPT.{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
              Spot Real Builders in Seconds.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Cut through recycled AI buzzwords. ResuSure X-rays any PDF resume for hard engineering
            telemetry, scores signal-to-noise in under 10ms, and stress-tests bold claims live.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-3.5 py-1.5 font-mono text-xs font-medium text-slate-700 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:text-sm">
              <Lock className="h-4 w-4 text-emerald-600" />
              Zero API Keys
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-white/95 px-3.5 py-1.5 font-mono text-xs font-medium text-slate-700 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:text-sm">
              <Cpu className="h-4 w-4 text-cyan-600" />
              100% Browser-Native
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white/95 px-3.5 py-1.5 font-mono text-xs font-medium text-slate-700 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:text-sm">
              <Zap className="h-4 w-4 text-amber-500" />
              &lt;10ms Deterministic Audit
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('xray')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:text-base"
            >
              X-Ray a PDF Resume
              <ArrowDownRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('arena')}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50 active:scale-[0.98] sm:text-base"
            >
              <Swords className="h-4 w-4 text-cyan-600" />
              Compare Two Candidates
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
