import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  Clock,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { AuditResult, DrillEvaluation } from '../types/audit';
import { evaluateDrillAnswer, generateDefenseDrill } from '../utils/drillGenerator';

interface DefenseDrillTabProps {
  audit: AuditResult;
}

const QUESTION_SECONDS = 30;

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

export const DefenseDrillTab: React.FC<DefenseDrillTabProps> = ({ audit }) => {
  const drillReveal = useScrollReveal<HTMLDivElement>();
  const questions = useMemo(() => generateDefenseDrill(audit), [audit]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [evaluations, setEvaluations] = useState<Record<string, DrillEvaluation>>({});
  const [showCriteria, setShowCriteria] = useState(false);

  // Reset drill state if the underlying resume changes
  useEffect(() => {
    setCurrentIdx(0);
    setTimerActive(false);
    setSecondsLeft(QUESTION_SECONDS);
    setDraftAnswer('');
    setEvaluations({});
    setShowCriteria(false);
  }, [audit.rawText]);

  const activeQuestion = questions[currentIdx];
  const activeEval = activeQuestion ? evaluations[activeQuestion.id] : undefined;

  useEffect(() => {
    if (!timerActive || !activeQuestion || activeEval) return;
    if (secondsLeft <= 0) {
      // Auto-grade when 30s timer hits zero
      const result = evaluateDrillAnswer(activeQuestion, draftAnswer, QUESTION_SECONDS, true);
      setEvaluations((prev) => ({ ...prev, [activeQuestion.id]: result }));
      setTimerActive(false);
      return;
    }

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, secondsLeft, activeQuestion, activeEval, draftAnswer]);

  const handleSelectQuestion = (idx: number) => {
    setCurrentIdx(idx);
    const targetQ = questions[idx];
    const existing = targetQ ? evaluations[targetQ.id] : undefined;
    setDraftAnswer(existing ? existing.answer : '');
    setSecondsLeft(QUESTION_SECONDS);
    setTimerActive(false);
  };

  const handleGradeAnswer = () => {
    if (!activeQuestion) return;
    const used = QUESTION_SECONDS - secondsLeft;
    const result = evaluateDrillAnswer(activeQuestion, draftAnswer, Math.max(1, used), false);
    setEvaluations((prev) => ({ ...prev, [activeQuestion.id]: result }));
    setTimerActive(false);
  };

  const insertDemoAnswer = (kind: 'strong' | 'weak') => {
    if (!activeQuestion) return;
    if (kind === 'strong') {
      setDraftAnswer(
        `We observed p99 latency spiking to 340ms under 1,800 req/s in k6 because of repeated unindexed Postgres scans. I added a composite B-tree index and Redis TTL cache with singleflight coalescing, which dropped p99 to 22ms—the trade-off was 15s eventual consistency on non-critical reads.`
      );
    } else {
      setDraftAnswer(
        `Basically I kind of just used ChatGPT to set up the boilerplate and things worked automatically, so I think performance was maybe better somehow.`
      );
    }
    if (!timerActive && !activeEval) {
      setTimerActive(true);
    }
  };

  return (
    <div
      ref={drillReveal.ref}
      className={`mx-auto max-w-4xl transition-all duration-[10000ms] ease-out ${
        drillReveal.visible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
      }`}
    >
      {/* SINGLE BLOCK: Interactive 30s Trap Question & Credibility Grader */}
      <div>
        {activeQuestion && (
          <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5 sm:p-6">
            <div>
              {/* Header + 30s Countdown */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-800">
                    Trap Question {activeQuestion.index} / 5
                  </span>
                  <span className="font-mono text-xs font-semibold text-indigo-600">
                    {activeQuestion.claimType}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`flex min-w-[126px] flex-col rounded-xl border px-3.5 py-2 shadow-sm transition-all ${
                      secondsLeft <= 8 && timerActive
                        ? 'animate-pulse border-rose-400 bg-gradient-to-r from-rose-500/15 to-pink-500/15 text-rose-700 shadow-rose-500/20 dark:text-rose-300'
                        : secondsLeft <= 15 && timerActive
                          ? 'border-amber-400 bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-amber-800 shadow-amber-500/20 dark:text-amber-300'
                          : 'border-indigo-300 bg-gradient-to-r from-indigo-50 to-cyan-50 text-indigo-950 shadow-indigo-500/10 dark:border-indigo-500/40 dark:from-indigo-950/80 dark:to-cyan-950/60 dark:text-indigo-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-base font-extrabold tabular-nums">
                      <Clock
                        className={`h-4 w-4 ${
                          secondsLeft <= 8 && timerActive
                            ? 'text-rose-600'
                            : secondsLeft <= 15 && timerActive
                              ? 'text-amber-600'
                              : 'text-indigo-600 dark:text-cyan-400'
                        }`}
                      />
                      <span>00:{String(secondsLeft).padStart(2, '0')}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                          secondsLeft <= 8
                            ? 'bg-rose-500'
                            : secondsLeft <= 15
                              ? 'bg-amber-500'
                              : 'bg-gradient-to-r from-indigo-500 to-cyan-500'
                        }`}
                        style={{ width: `${(secondsLeft / QUESTION_SECONDS) * 100}%` }}
                      />
                    </div>
                  </div>

                  {!activeEval && (
                    <button
                      type="button"
                      onClick={() => setTimerActive((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-amber-500/25 transition-all hover:brightness-105"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {timerActive ? 'Pause Timer' : 'Start 30s Drill'}
                    </button>
                  )}
                </div>
              </div>

              {/* Claim Quote */}
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Target Resume Claim
                </span>
                <p className="mt-1 font-mono text-xs leading-relaxed text-amber-950">
                  &ldquo;{activeQuestion.sourceLine}&rdquo;
                </p>
              </div>

              {/* Skeptical Question */}
              <div className="mt-4 rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 via-pink-50/70 to-violet-50/70 p-4">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-rose-700">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  Interviewer Follow-Up
                </div>
                <p className="mt-2 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                  {activeQuestion.trapQuestion}
                </p>

                <button
                  type="button"
                  aria-expanded={showCriteria}
                  onClick={() => setShowCriteria((prev) => !prev)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white/90 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition-colors hover:border-indigo-400 hover:bg-indigo-50"
                >
                  <span>{showCriteria ? 'Hide Strong Answer Criteria' : 'View Strong Answer Criteria'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      showCriteria ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    showCriteria ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="rounded-lg border border-indigo-100 bg-white/85 px-3 py-2 text-xs text-slate-600">
                      <strong className="text-indigo-700">What Passes:</strong>{' '}
                      {activeQuestion.whatGoodLooksLike}
                    </p>
                  </div>
                </div>
              </div>

              {/* Answer Input */}
              <div className="mt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="drill-answer"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Your 30-Second Technical Defense
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => insertDemoAnswer('weak')}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Test Weak Bluff Answer
                    </button>
                    <button
                      type="button"
                      onClick={() => insertDemoAnswer('strong')}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      Test High-Signal Answer
                    </button>
                  </div>
                </div>

                <textarea
                  id="drill-answer"
                  value={draftAnswer}
                  onChange={(e) => {
                    setDraftAnswer(e.target.value);
                    if (!timerActive && !activeEval && e.target.value.length === 1) {
                      setTimerActive(true);
                    }
                  }}
                  placeholder="Defend with concrete technical nouns (e.g., B-tree index, Redis TTL, k6), causal reasoning ('because', 'trade-off', 'measured'), and numbers. Avoid hedging ('basically', 'kind of', 'just used')..."
                  className="min-h-[140px] w-full resize-y rounded-xl border border-indigo-200 bg-[#F8FAFF] p-3.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    Checks: Concrete Tech Nouns • Causal Reasoning • Hedging Penalty
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGradeAnswer}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/30 transition-all hover:brightness-110"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Grade Credibility
                    </button>
                    {currentIdx < questions.length - 1 && (
                      <button
                        type="button"
                        onClick={() => handleSelectQuestion(currentIdx + 1)}
                        className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50"
                      >
                        Next Question →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Instant Credibility Grader Output */}
            {activeEval && (
              <div className="animate-fade-slide mt-5 rounded-xl border border-indigo-200 bg-[#F8FAFF] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
                  <div className="flex items-center gap-2">
                    {activeEval.score >= 72 ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <AlertOctagon
                        className={`h-5 w-5 ${
                          activeEval.score >= 46 ? 'text-amber-600' : 'text-rose-600'
                        }`}
                      />
                    )}
                    <span className="text-sm font-bold text-slate-900">{activeEval.verdict}</span>
                    {activeEval.timedOut && (
                      <span className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-700">
                        Timed Out (30s)
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono text-xl font-extrabold ${
                      activeEval.score >= 72
                        ? 'text-emerald-600'
                        : activeEval.score >= 46
                          ? 'text-amber-600'
                          : 'text-rose-600'
                    }`}
                  >
                    {activeEval.score}/100
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">{activeEval.feedback}</p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      Tech Nouns ({activeEval.concreteNounsFound.length})
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-emerald-950">
                      {activeEval.concreteNounsFound.length > 0
                        ? activeEval.concreteNounsFound.slice(0, 6).join(', ')
                        : 'None detected'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-2.5">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-800">
                      Causal Depth ({activeEval.causalMarkersFound.length})
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-cyan-950">
                      {activeEval.causalMarkersFound.length > 0
                        ? activeEval.causalMarkersFound.join(', ')
                        : 'Missing ("because", "measured")'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700">
                      Hedging Flags ({activeEval.hedgingPenaltiesFound.length})
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-rose-950">
                      {activeEval.hedgingPenaltiesFound.length > 0
                        ? activeEval.hedgingPenaltiesFound.join(', ')
                        : 'Clean (0 hedging flags)'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
