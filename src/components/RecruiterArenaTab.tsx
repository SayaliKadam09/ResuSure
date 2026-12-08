import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Award, CheckCircle2, Flame, Layers, RotateCcw, Swords } from 'lucide-react';
import {
  AI_SLOP_RESUME,
  HIGH_SIGNAL_BUILDER_RESUME,
  MID_SIGNAL_CAMPUS_RESUME,
} from '../data/sampleResumes';
import { analyzeResume } from '../utils/analyzer';
import { DropdownOption, InteractiveDropdown } from './InteractiveDropdown';
import { SignalGauge } from './SignalGauge';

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

export const RecruiterArenaTab: React.FC = () => {
  const [leftResume, setLeftResume] = useState<string>(AI_SLOP_RESUME);
  const [rightResume, setRightResume] = useState<string>(HIGH_SIGNAL_BUILDER_RESUME);
  const verdictReveal = useScrollReveal<HTMLDivElement>();
  const duelReveal = useScrollReveal<HTMLDivElement>();

  const leftAudit = useMemo(() => analyzeResume(leftResume), [leftResume]);
  const rightAudit = useMemo(() => analyzeResume(rightResume), [rightResume]);

  const scoreDelta = rightAudit.signalToNoiseScore - leftAudit.signalToNoiseScore;
  const winner =
    Math.abs(scoreDelta) <= 4
      ? 'tie'
      : scoreDelta > 0
        ? 'right'
        : 'left';

  const dimensions = [
    {
      label: 'Metric Density',
      leftVal: leftAudit.arenaMetrics.metricDensity,
      rightVal: rightAudit.arenaMetrics.metricDensity,
    },
    {
      label: 'Tech Depth',
      leftVal: leftAudit.arenaMetrics.techDepth,
      rightVal: rightAudit.arenaMetrics.techDepth,
    },
    {
      label: 'Originality',
      leftVal: leftAudit.arenaMetrics.originality,
      rightVal: rightAudit.arenaMetrics.originality,
    },
    {
      label: 'Cliché Resistance',
      leftVal: leftAudit.arenaMetrics.clicheResistance,
      rightVal: rightAudit.arenaMetrics.clicheResistance,
    },
  ];

  const handleSwap = () => {
    setLeftResume(rightResume);
    setRightResume(leftResume);
  };

  const handleReset = () => {
    setLeftResume(AI_SLOP_RESUME);
    setRightResume(HIGH_SIGNAL_BUILDER_RESUME);
  };

  const presetOptions: DropdownOption[] = [
    {
      id: 'slop',
      label: 'Aarav Sharma — AI-Slop',
      description: 'Inflated buzzwords with zero verifiable baselines.',
      badge: '4 / 100',
      badgeClass: 'bg-rose-100 text-rose-700',
      icon: Flame,
      iconClass: 'text-rose-600',
    },
    {
      id: 'mid',
      label: 'Rohan Kulkarni — Intern',
      description: 'Real project stack mixed with unverified claims.',
      badge: 'Mixed',
      badgeClass: 'bg-amber-100 text-amber-800',
      icon: Layers,
      iconClass: 'text-amber-600',
    },
    {
      id: 'builder',
      label: 'Priya Nair — Builder',
      description: 'Latency benchmarks, telemetry, and GitHub proof.',
      badge: '98 / 100',
      badgeClass: 'bg-emerald-100 text-emerald-700',
      icon: CheckCircle2,
      iconClass: 'text-emerald-600',
    },
  ];

  const getPresetId = (text: string) =>
    text === AI_SLOP_RESUME
      ? 'slop'
      : text === MID_SIGNAL_CAMPUS_RESUME
        ? 'mid'
        : text === HIGH_SIGNAL_BUILDER_RESUME
          ? 'builder'
          : undefined;

  const applyPreset = (side: 'left' | 'right', id: string) => {
    const map: Record<string, string> = {
      slop: AI_SLOP_RESUME,
      mid: MID_SIGNAL_CAMPUS_RESUME,
      builder: HIGH_SIGNAL_BUILDER_RESUME,
    };
    const next = map[id];
    if (!next) return;
    if (side === 'left') setLeftResume(next);
    else setRightResume(next);
  };

  return (
    <div className="space-y-6">
      {/* Hiring Committee Verdict Banner */}
      <div
        ref={verdictReveal.ref}
        className={`glass-card relative overflow-hidden rounded-2xl p-5 transition-all duration-[5000ms] ease-out ${
          verdictReveal.visible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 shadow-md shadow-indigo-500/25">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Hiring Verdict
                </span>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                  Δ {Math.abs(scoreDelta)} Signal Pts
                </span>
              </div>
              <h2 className="mt-1 font-heading text-lg font-normal tracking-wide text-slate-900 sm:text-xl">
                {winner === 'tie'
                  ? 'Deadlock: Both candidates show comparable signal strength—advance both to Defense Drill.'
                  : winner === 'right'
                    ? `Candidate B wins decisively (${rightAudit.signalToNoiseScore} vs ${leftAudit.signalToNoiseScore}) — Fast-Track to Technical Round`
                    : `Candidate A wins decisively (${leftAudit.signalToNoiseScore} vs ${rightAudit.signalToNoiseScore}) — Fast-Track to Technical Round`}
              </h2>
              <ul className="mt-1.5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                {winner === 'tie' ? (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                      <span>Signal gap: {Math.abs(scoreDelta)} pts — both candidates tied.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      <span>Next step: Run 30s Defense Drill to verify ownership.</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>
                        Winner proofs: {winner === 'right' ? rightAudit.verifiedProofCount : leftAudit.verifiedProofCount} verified signals
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                      <span>
                        Opponent noise: {winner === 'right' ? leftAudit.buzzwordInflationCount : rightAudit.buzzwordInflationCount} AI clichés
                      </span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:border-indigo-400 hover:bg-indigo-100"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-cyan-600" />
              Swap Sides
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-violet-600" />
              Reset Samples
            </button>
          </div>
        </div>

        {/* Head-to-Head Comparison Bars */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-indigo-100 pt-5 md:grid-cols-2 lg:grid-cols-4">
          {dimensions.map((dim) => {
            const rightHigher = dim.rightVal >= dim.leftVal;
            return (
              <div
                key={dim.label}
                className="rounded-xl border border-indigo-100 bg-[#F8FAFF] p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>{dim.label}</span>
                  <span className="font-mono text-[11px] text-indigo-600">
                    {dim.leftVal} vs {dim.rightVal}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  <div>
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-500">
                      <span>Candidate A</span>
                      <span className={!rightHigher ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
                        {dim.leftVal}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          !rightHigher
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                            : 'bg-gradient-to-r from-rose-500 to-pink-500'
                        }`}
                        style={{ width: `${dim.leftVal}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-500">
                      <span>Candidate B</span>
                      <span className={rightHigher ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
                        {dim.rightVal}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          rightHigher
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                            : 'bg-gradient-to-r from-rose-500 to-pink-500'
                        }`}
                        style={{ width: `${dim.rightVal}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Split-Screen Editable Comparison */}
      <div ref={duelReveal.ref} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Candidate A */}
        <div
          className={`glass-card flex flex-col rounded-2xl p-5 ${
            duelReveal.visible ? 'animate-collide-left' : 'opacity-0'
          } ${winner === 'left' ? 'ring-2 ring-indigo-500/60' : ''}`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-indigo-100 pb-4">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-600" />
                <h3 className="font-heading text-base font-normal tracking-wide text-slate-900 dark:text-slate-100 sm:text-lg">
                  Candidate A
                </h3>
              </div>
              <ul className="space-y-1 font-mono text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  <span>Clichés: {leftAudit.buzzwordInflationCount}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>Proofs: {leftAudit.verifiedProofCount}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  <span>Metric Density: {leftAudit.hardMetricDensity}%</span>
                </li>
              </ul>
              <InteractiveDropdown
                triggerLabel="Switch Preset"
                options={presetOptions}
                selectedId={getPresetId(leftResume)}
                onSelect={(id) => applyPreset('left', id)}
                menuHeader="Load Candidate A"
                buttonClassName="py-1.5"
              />
            </div>
            <SignalGauge
              score={leftAudit.signalToNoiseScore}
              riskLevel={leftAudit.riskLevel}
              size="sm"
            />
          </div>

          <textarea
            value={leftResume}
            onChange={(e) => setLeftResume(e.target.value)}
            spellCheck={false}
            className="mt-4 min-h-[340px] w-full flex-1 resize-y rounded-xl border border-indigo-200/80 bg-[#F8FAFF] p-3.5 font-mono text-[13px] leading-relaxed text-slate-800 transition-colors focus:border-rose-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950 sm:text-sm"
          />
        </div>

        {/* Candidate B */}
        <div
          className={`glass-card flex flex-col rounded-2xl p-5 ${
            duelReveal.visible ? 'animate-collide-right' : 'opacity-0'
          } ${winner === 'right' ? 'ring-2 ring-indigo-500/60' : ''}`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-indigo-100 pb-4">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <h3 className="font-heading text-base font-normal tracking-wide text-slate-900 dark:text-slate-100 sm:text-lg">
                  Candidate B
                </h3>
              </div>
              <ul className="space-y-1 font-mono text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  <span>Clichés: {rightAudit.buzzwordInflationCount}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>Proofs: {rightAudit.verifiedProofCount}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  <span>Metric Density: {rightAudit.hardMetricDensity}%</span>
                </li>
              </ul>
              <InteractiveDropdown
                triggerLabel="Switch Preset"
                options={presetOptions}
                selectedId={getPresetId(rightResume)}
                onSelect={(id) => applyPreset('right', id)}
                menuHeader="Load Candidate B"
                buttonClassName="py-1.5"
              />
            </div>
            <SignalGauge
              score={rightAudit.signalToNoiseScore}
              riskLevel={rightAudit.riskLevel}
              size="sm"
            />
          </div>

          <textarea
            value={rightResume}
            onChange={(e) => setRightResume(e.target.value)}
            spellCheck={false}
            className="mt-4 min-h-[340px] w-full flex-1 resize-y rounded-xl border border-indigo-200/80 bg-[#F8FAFF] p-3.5 font-mono text-[13px] leading-relaxed text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950 sm:text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
        <Swords className="h-3.5 w-3.5 text-indigo-600" />
        <span>
          Edit either resume live — scores and hiring verdict recalculate in &lt;5ms.
        </span>
      </div>
    </div>
  );
};
