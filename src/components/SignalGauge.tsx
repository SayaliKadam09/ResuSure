import React from 'react';
import { RiskLevel } from '../types/audit';

interface SignalGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  size?: 'md' | 'sm';
}

export const SignalGauge: React.FC<SignalGaugeProps> = ({ score, riskLevel, size = 'md' }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = size === 'sm' ? 42 : 54;
  const strokeWidth = size === 'sm' ? 8 : 10;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 270-degree gauge
  const arcLength = circumference * arcFraction;
  const dashOffset = arcLength - (clamped / 100) * arcLength;

  const palette =
    clamped >= 75
      ? { stroke: '#059669', text: 'text-emerald-600', glow: 'drop-shadow(0 0 10px rgba(5,150,105,0.28))' }
      : clamped >= 50
        ? { stroke: '#d97706', text: 'text-amber-600', glow: 'drop-shadow(0 0 10px rgba(217,119,6,0.28))' }
        : { stroke: '#e11d48', text: 'text-rose-600', glow: 'drop-shadow(0 0 10px rgba(225,29,72,0.28))' };

  const riskBadgeClasses: Record<RiskLevel, string> = {
    Low: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    Moderate: 'border-amber-300 bg-amber-50 text-amber-800',
    High: 'border-rose-300 bg-rose-50 text-rose-700',
    Critical: 'border-rose-400 bg-rose-100 text-rose-800',
  };

  const dim = size === 'sm' ? 112 : 144;
  const center = dim / 2;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-[225deg] overflow-visible">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e0e7ff"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
              filter: palette.glow,
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className={`font-mono font-bold tracking-tight ${size === 'sm' ? 'text-2xl' : 'text-4xl'} ${palette.text}`}>
            {clamped}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            / 100 Signal
          </span>
        </div>
      </div>

      <div
        className={`-mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${riskBadgeClasses[riskLevel]}`}
      >
        <span className="uppercase tracking-wider">AI-Slop Risk:</span>
        <span>{riskLevel}</span>
      </div>
    </div>
  );
};
