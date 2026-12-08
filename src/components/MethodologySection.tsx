import React, { useEffect, useRef, useState } from 'react';
import { Binary, Filter, ShieldAlert, ShieldCheck } from 'lucide-react';

function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export const MethodologySection: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState<string | null>(null);
  const cardsReveal = useScrollReveal<HTMLDivElement>();

  const steps = [
    {
      step: '01',
      title: 'Cliché & Fluff Detection',
      icon: Filter,
      accent: 'text-rose-600 border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
      activeGradient: 'from-rose-600 via-pink-600 to-orange-500 border-rose-400 shadow-[0_14px_30px_-8px_rgba(225,29,72,0.5)]',
      description:
        'Flags overused LLM phrasing ("spearheaded synergy", "cutting-edge", "robust and scalable") and hollow buzzword wrappers on sight.',
    },
    {
      step: '02',
      title: 'Telemetry Verification',
      icon: Binary,
      accent: 'text-cyan-700 border-cyan-200 bg-cyan-50 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
      activeGradient: 'from-cyan-600 via-sky-600 to-indigo-600 border-cyan-400 shadow-[0_14px_30px_-8px_rgba(8,145,178,0.5)]',
      description:
        'Weighs hard engineering units (ms, p95/p99, req/s, before→after baselines) and systems primitives against unsupported percentage gains.',
    },
    {
      step: '03',
      title: '30s Defense Stress-Test',
      icon: ShieldAlert,
      accent: 'text-violet-700 border-violet-200 bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300',
      activeGradient: 'from-violet-600 via-indigo-600 to-cyan-500 border-violet-400 shadow-[0_14px_30px_-8px_rgba(124,58,237,0.5)]',
      description:
        'Turns your 5 boldest claims into targeted follow-up traps that reward causal engineering depth ("because", "trade-off") and flag hedging.',
    },
  ];

  return (
    <section id="methodology" className="border-t border-indigo-100 bg-gradient-to-b from-[#F6F8FF] to-indigo-50/80 py-14 dark:border-slate-800 dark:from-[#070B19] dark:to-[#0B1124]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 sm:text-sm">
            Under the Hood
          </span>
          <h2 className="mt-2 font-heading text-3xl font-normal tracking-wide text-slate-900 dark:text-slate-100 sm:text-4xl">
            Explainable Rules. Zero Black-Box Guessing.
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Every flag maps to a transparent lexical or telemetry rule—auditable line by line in under 10 milliseconds.
          </p>
        </div>

        <div
          ref={cardsReveal.ref}
          className={`mt-10 grid grid-cols-1 gap-6 transition-all duration-1000 ease-out md:grid-cols-3 ${
            cardsReveal.visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          {steps.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setSelectedStep(isSelected ? null : item.step)}
                className={`flex flex-col rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-1 ${
                  isSelected
                    ? `animate-card-dance bg-gradient-to-br text-white ${item.activeGradient}`
                    : 'glass-card hover:border-indigo-300 hover:shadow-lg dark:hover:border-indigo-500/50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                      isSelected ? 'border-white/30 bg-white/20 text-white' : item.accent
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`font-mono text-xs font-bold ${
                      isSelected ? 'text-white/90' : 'text-indigo-400'
                    }`}
                  >
                    STEP {item.step}
                  </span>
                </div>
                <h3
                  className={`mt-4 font-heading text-lg font-normal tracking-wide sm:text-xl ${
                    isSelected ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed sm:text-[15px] ${
                    isSelected ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-indigo-200 bg-white/95 p-4 text-center font-mono text-xs font-medium text-indigo-900 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:text-indigo-200 sm:text-sm">
          Signal-to-Noise Score = clamp(44 + ProofTelemetry(units, baselines, stack) − NoisePenalty(AI_slop × 6.2 + unverified × 4.8), 4, 98)
        </div>
      </div>
    </section>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-indigo-100 bg-white py-6 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">ResuSure</span>
          <span>•</span>
          <span>Campus &amp; Industries | Build Smarter Ecosystems</span>
        </div>
        <div className="font-mono text-[11px] text-indigo-600/80 dark:text-indigo-400/80">
          100% Client-Side TypeScript Engine • Zero API Keys • Crash-Proof Live Demo
        </div>
      </div>
    </footer>
  );
};
