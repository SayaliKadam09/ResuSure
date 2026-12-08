import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  Flame,
  Gauge,
  Layers,
  Microscope,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { AnnotationSpan, AuditResult, SignalKind } from '../types/audit';
import {
  AI_SLOP_RESUME,
  HIGH_SIGNAL_BUILDER_RESUME,
  MID_SIGNAL_CAMPUS_RESUME,
} from '../data/sampleResumes';
import { extractTextFromPdf } from '../utils/pdfParser';
import { DropdownOption, InteractiveDropdown } from './InteractiveDropdown';
import { SignalGauge } from './SignalGauge';

interface AuditXRayTabProps {
  resumeText: string;
  onChangeResume: (text: string) => void;
  audit: AuditResult;
  onLaunchDrill: () => void;
}

type FilterMode = 'all' | SignalKind;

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

export const AuditXRayTab: React.FC<AuditXRayTabProps> = ({
  resumeText,
  onChangeResume,
  audit,
  onLaunchDrill,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedSpan, setSelectedSpan] = useState<AnnotationSpan | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [expandedRewriteId, setExpandedRewriteId] = useState<string | null>(null);
  const inputReveal = useScrollReveal<HTMLDivElement>();
  const riskReveal = useScrollReveal<HTMLDivElement>();
  const xrayReveal = useScrollReveal<HTMLDivElement>();
  const coachReveal = useScrollReveal<HTMLDivElement>();

  const selectedSampleId =
    resumeText === AI_SLOP_RESUME
      ? 'slop'
      : resumeText === MID_SIGNAL_CAMPUS_RESUME
        ? 'mid'
        : resumeText === HIGH_SIGNAL_BUILDER_RESUME
          ? 'builder'
          : undefined;

  const sampleOptions: DropdownOption[] = [
    {
      id: 'slop',
      label: 'Aarav Sharma — AI-Slop Resume',
      description: 'Buzzword-heavy LLM template with unverified multipliers.',
      badge: '4 / 100',
      badgeClass: 'bg-rose-100 text-rose-700',
      icon: Flame,
      iconClass: 'text-rose-600',
    },
    {
      id: 'mid',
      label: 'Rohan Kulkarni — Campus Intern',
      description: 'Mixed profile: real stack & Redis delta alongside hype fluff.',
      badge: 'Mixed',
      badgeClass: 'bg-amber-100 text-amber-800',
      icon: Layers,
      iconClass: 'text-amber-600',
    },
    {
      id: 'builder',
      label: 'Priya Nair — Systems Builder',
      description: 'Verified p95/p99 benchmarks, baselines, and GitHub artifacts.',
      badge: '98 / 100',
      badgeClass: 'bg-emerald-100 text-emerald-700',
      icon: CheckCircle2,
      iconClass: 'text-emerald-600',
    },
  ];

  const handleSelectSample = (id: string) => {
    const map: Record<string, string> = {
      slop: AI_SLOP_RESUME,
      mid: MID_SIGNAL_CAMPUS_RESUME,
      builder: HIGH_SIGNAL_BUILDER_RESUME,
    };
    const nextText = map[id];
    if (!nextText) return;
    onChangeResume(nextText);
    setSelectedSpan(null);
    setUploadNotice(null);
    setUploadError(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = /\.pdf$/i.test(file.name) || file.type === 'application/pdf';
    if (!isPdf) {
      setUploadNotice(null);
      setUploadError('Only .pdf resume files are accepted (.txt and other formats are disabled).');
      e.target.value = '';
      return;
    }

    setIsParsingPdf(true);
    setUploadError(null);
    setUploadNotice(null);
    try {
      const text = await extractTextFromPdf(file);
      onChangeResume(text);
      setSelectedSpan(null);
      setUploadNotice(`Parsed ${file.name} (${text.length.toLocaleString()} chars extracted)`);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to extract text from the selected PDF. Please try another PDF or paste the text directly.';
      setUploadError(message);
    } finally {
      setIsParsingPdf(false);
      e.target.value = '';
    }
  };

  const handleCopyRewrite = async (id: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      setUploadNotice('Clipboard access blocked by browser permissions — copy the rewrite text manually.');
    }
  };

  const firstDiagnosticSpan = useMemo(() => {
    for (const line of audit.lines) {
      const match = line.spans.find((s) => filterMode === 'all' || s.kind === filterMode);
      if (match) return match;
    }
    return null;
  }, [audit.lines, filterMode]);

  const activeDiagnostic = selectedSpan ?? firstDiagnosticSpan;

  const spanStyle = (kind: SignalKind) => {
    if (kind === 'proof') {
      return 'border-b-2 border-emerald-500 bg-emerald-100/85 text-emerald-900 hover:bg-emerald-200/80';
    }
    if (kind === 'slop') {
      return 'border-b-2 border-rose-500 bg-rose-100/85 text-rose-900 hover:bg-rose-200/80';
    }
    return 'border-b-2 border-amber-500 bg-amber-100/85 text-amber-950 hover:bg-amber-200/80';
  };

  const renderLineWithSpans = (raw: string, spans: AnnotationSpan[]) => {
    const visibleSpans =
      filterMode === 'all' ? spans : spans.filter((s) => s.kind === filterMode);

    if (visibleSpans.length === 0) {
      return <span>{raw || '\u00A0'}</span>;
    }

    const parts: React.ReactNode[] = [];
    let cursor = 0;

    visibleSpans.forEach((span, idx) => {
      if (span.start > cursor) {
        parts.push(<span key={`txt-${idx}-${cursor}`}>{raw.slice(cursor, span.start)}</span>);
      }

      const icon = span.kind === 'proof' ? '🟢' : span.kind === 'slop' ? '🔴' : '🟡';
      parts.push(
        <span
          key={`sp-${idx}-${span.start}`}
          role="button"
          tabIndex={0}
          onMouseEnter={() => setSelectedSpan(span)}
          onClick={() => setSelectedSpan(span)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSelectedSpan(span);
            }
          }}
          title={`${icon} ${span.label}: ${span.reason}`}
          className={`group relative mx-0.5 inline-block cursor-pointer rounded px-1 py-0.5 transition-colors ${spanStyle(
            span.kind
          )}`}
        >
          {raw.slice(span.start, span.end)}
        </span>
      );
      cursor = span.end;
    });

    if (cursor < raw.length) {
      parts.push(<span key={`tail-${cursor}`}>{raw.slice(cursor)}</span>);
    }

    return parts;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT PANEL: Input & Samples */}
      <div
        ref={inputReveal.ref}
        className={`flex flex-col gap-4 transition-all duration-[5000ms] ease-out lg:col-span-5 ${
          inputReveal.visible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
        }`}
      >
        <div className="glass-card flex h-full flex-col rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600" />
              <h2 className="font-heading text-base font-normal tracking-wide text-slate-900 sm:text-lg">
                Resume Input
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
              <span>{audit.wordCount} words</span>
              <span>•</span>
              <span>{audit.bulletCount} bullets</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <InteractiveDropdown
              triggerLabel={
                selectedSampleId === 'slop'
                  ? 'Preset: AI-Slop'
                  : selectedSampleId === 'mid'
                    ? 'Preset: Campus Intern'
                    : selectedSampleId === 'builder'
                      ? 'Preset: Systems Builder'
                      : 'Load Sample Preset'
              }
              triggerSublabel="3 profiles"
              options={sampleOptions}
              selectedId={selectedSampleId}
              onSelect={handleSelectSample}
              triggerIcon={Sparkles}
              menuHeader="Choose Benchmark Resume"
            />

            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={isParsingPdf}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs font-semibold text-indigo-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-100 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5 text-indigo-600" />
                {isParsingPdf ? 'Parsing PDF...' : 'Upload PDF Resume'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeResume('');
                  setSelectedSpan(null);
                  setUploadNotice(null);
                  setUploadError(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {uploadNotice && (
            <p className="mt-2 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1.5 font-mono text-[11px] font-medium text-cyan-800">
              {uploadNotice}
            </p>
          )}

          {uploadError && (
            <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-mono text-[11px] font-medium text-rose-700">
              {uploadError}
            </p>
          )}

          <div className="group relative mt-3 flex flex-1 flex-col rounded-2xl bg-gradient-to-br from-indigo-500/30 via-violet-500/30 to-cyan-500/30 p-[2px] shadow-sm transition-all duration-300 focus-within:from-indigo-500 focus-within:via-violet-500 focus-within:to-cyan-500 focus-within:shadow-[0_12px_30px_-8px_rgba(79,70,229,0.35)]">
            <div className="flex flex-1 flex-col overflow-hidden rounded-[14px] bg-white dark:bg-slate-950">
              <textarea
                value={resumeText}
                onChange={(e) => {
                  onChangeResume(e.target.value);
                  setSelectedSpan(null);
                }}
                placeholder="Upload a .pdf resume above or paste resume text here to run instant deterministic Signal-to-Noise X-Ray..."
                spellCheck={false}
                className="min-h-[360px] w-full flex-1 resize-y bg-[#F8FAFF] p-3.5 font-mono text-[13px] leading-relaxed text-slate-800 placeholder-slate-400 transition-colors focus:bg-white focus:outline-none dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-950 sm:text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100 bg-indigo-50/50 px-3 py-1.5 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live Engine
                  </span>
                  <span>•</span>
                  <span>{resumeText.split('\n').filter(Boolean).length} lines</span>
                  <span>•</span>
                  <span>{audit.wordCount} words</span>
                </div>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {audit.signalToNoiseScore}/100 Signal
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-violet-50/70 to-amber-50/80 px-3 py-2.5">
            <span className="text-xs font-medium text-slate-700">
              Ready to interrogate the boldest claims in this resume?
            </span>
            <button
              type="button"
              onClick={onLaunchDrill}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-amber-500/25 transition-all hover:brightness-105"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Stress-Test in Defense Drill →
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Gauge + Metrics + Interactive X-Ray + De-Slop Coach */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        {/* Top Score & 3 Metric Cards */}
        <div
          ref={riskReveal.ref}
          className={`glass-card rounded-2xl p-5 transition-all duration-[5000ms] ease-out ${
            riskReveal.visible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
          }`}
        >
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="flex justify-center border-b border-indigo-100 pb-4 md:col-span-4 md:border-b-0 md:border-r md:pb-0 md:pr-4">
              <SignalGauge score={audit.signalToNoiseScore} riskLevel={audit.riskLevel} />
            </div>

            <div className="flex flex-col gap-3 md:col-span-8">
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Verdict:</strong> {audit.riskLevel} ({audit.signalToNoiseScore}/100 Signal)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Noise:</strong> {audit.buzzwordInflationCount} AI clichés, {audit.unverifiedClaimCount} unverified claims
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Proof:</strong> {audit.verifiedProofCount} verified signals ({audit.hardMetricDensity}% metric density)
                  </span>
                </li>
              </ul>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-pink-50/70 p-3 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-rose-900/80">AI Cliché Flags</span>
                    <Flame className="h-4 w-4 text-rose-600" />
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold text-rose-600">
                    {audit.buzzwordInflationCount}
                  </div>
                  <div className="mt-0.5 text-xs text-rose-700/85">
                    {audit.unverifiedClaimCount} unverified claims
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-3 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-900/80">Metric Density</span>
                    <Gauge className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold text-emerald-600">
                    {audit.hardMetricDensity}%
                  </div>
                  <div className="mt-0.5 text-xs text-emerald-700/85">
                    {audit.verifiedProofCount} proof signals
                  </div>
                </div>

                <div className="rounded-xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-indigo-50/70 p-3 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-900/80">Tech Depth</span>
                    <Microscope className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold text-indigo-600">
                    {audit.technicalSpecificityIndex}
                    <span className="text-base text-indigo-400">/100</span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-indigo-700/85">
                    {audit.uniqueTechStack.length} stack tokens
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Highlighted X-Ray View */}
        <div
          ref={xrayReveal.ref}
          className={`glass-card rounded-2xl p-5 transition-all duration-[5000ms] ease-out ${
            xrayReveal.visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-3">
            <div>
              <h3 className="flex items-center gap-2 font-heading text-base font-normal tracking-wide text-slate-900 sm:text-lg">
                <Microscope className="h-4 w-4 text-indigo-600" />
                Line-by-Line Signal X-Ray
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Click or hover any highlight to inspect the exact rule behind the score.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  { id: 'all', label: 'All Signals' },
                  { id: 'slop', label: `🔴 AI Slop (${audit.buzzwordInflationCount})` },
                  { id: 'unverified', label: `🟡 Unverified (${audit.unverifiedClaimCount})` },
                  { id: 'proof', label: `🟢 Proof (${audit.verifiedProofCount})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilterMode(pill.id)}
                  className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                    filterMode === pill.id
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                      : 'border-indigo-100 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:text-slate-900'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Diagnostic Inspector Bar */}
          <div className="mt-3 rounded-xl border border-indigo-100 bg-[#F8FAFF] p-3">
            {activeDiagnostic ? (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 text-sm">
                  {activeDiagnostic.kind === 'proof'
                    ? '🟢'
                    : activeDiagnostic.kind === 'slop'
                      ? '🔴'
                      : '🟡'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono text-xs font-bold ${
                        activeDiagnostic.kind === 'proof'
                          ? 'text-emerald-700'
                          : activeDiagnostic.kind === 'slop'
                            ? 'text-rose-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {activeDiagnostic.label}
                    </span>
                    <code className="rounded bg-indigo-100/80 px-1.5 py-0.5 font-mono text-[11px] text-indigo-900">
                      "{activeDiagnostic.text}"
                    </code>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">{activeDiagnostic.reason}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 sm:text-sm">
                No flagged phrases in the current filter. Upload a PDF resume or switch filter mode to inspect lines.
              </p>
            )}
          </div>

          {/* Annotated Lines */}
          <div className="mt-3 max-h-[300px] overflow-y-auto rounded-xl border border-indigo-100 bg-white p-3 font-mono text-[13px] leading-relaxed shadow-inner sm:text-sm">
            {audit.lines.length === 0 ? (
              <p className="py-8 text-center text-slate-400">Resume is empty.</p>
            ) : (
              audit.lines.map((line) => (
                <div
                  key={line.lineNumber}
                  className="group flex gap-3 rounded px-1.5 py-0.5 transition-colors hover:bg-indigo-50/70"
                >
                  <span className="w-6 shrink-0 select-none text-right text-[11px] text-indigo-400">
                    {line.lineNumber}
                  </span>
                  <div className="min-w-0 flex-1 whitespace-pre-wrap break-words text-slate-800">
                    {renderLineWithSpans(line.raw, line.spans)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* De-Slop Rewrite Coach */}
        <div
          ref={coachReveal.ref}
          className={`glass-card rounded-2xl p-5 transition-all duration-[5000ms] ease-out ${
            coachReveal.visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
            <div>
              <h3 className="flex items-center gap-2 font-heading text-base font-normal tracking-wide text-slate-900 sm:text-lg">
                <Wand2 className="h-4 w-4 text-violet-600" />
                De-Slop Rewrite Coach
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Your top {audit.weakestRewrites.length || 0} weakest bullets converted into metrics-first proof. Click any bullet to expand.
              </p>
            </div>
          </div>

          {audit.weakestRewrites.length === 0 ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Zero high-slop bullets found. Every substantial line avoids buzzword inflation or backs claims with real telemetry.
              </span>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {audit.weakestRewrites.map((item, idx) => {
                const isOpen =
                  expandedRewriteId === null ? idx === 0 : expandedRewriteId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition-all duration-200 ${
                      isOpen
                        ? 'border-indigo-300 bg-[#F8FAFF] shadow-sm'
                        : 'border-indigo-100 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedRewriteId((prev) =>
                          prev === item.id || (prev === null && idx === 0) ? '__none__' : item.id
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 p-3.5 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-600">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Weak Bullet #{idx + 1}
                          </span>
                          {item.detectedIssues.slice(0, 2).map((issue) => (
                            <span
                              key={issue}
                              className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-medium text-rose-700"
                            >
                              {issue}
                            </span>
                          ))}
                        </div>
                        <p className="mt-1.5 truncate font-mono text-xs text-slate-600">
                          {item.original}
                        </p>
                      </div>

                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-indigo-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-indigo-700' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-indigo-100 px-3.5 pb-3.5 pt-3">
                          <p className="rounded-lg border border-rose-200 bg-rose-50/80 px-2.5 py-1.5 font-mono text-xs text-slate-700 line-through decoration-rose-500/70">
                            {item.original}
                          </p>

                          <div className="mt-2.5 space-y-2">
                            <div>
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                Metrics-First Template
                              </span>
                              <p className="mt-0.5 text-xs font-medium text-slate-800">
                                {item.template}
                              </p>
                            </div>

                            <div className="rounded-lg border border-emerald-200 bg-emerald-50/90 p-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                  Verified Builder Example
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyRewrite(item.id, item.exampleRewrite)}
                                  className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200 transition-colors hover:bg-emerald-100"
                                >
                                  <Copy className="h-3 w-3" />
                                  {copiedId === item.id ? 'Copied!' : 'Copy'}
                                </button>
                              </div>
                              <p className="mt-1 font-mono text-xs text-emerald-950">
                                {item.exampleRewrite}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-600">{item.whyItWorks}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
