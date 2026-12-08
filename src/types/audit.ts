export type SignalKind = 'slop' | 'unverified' | 'proof';

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface AnnotationSpan {
  start: number;
  end: number;
  text: string;
  kind: SignalKind;
  label: string;
  reason: string;
}

export interface AnalyzedLine {
  lineNumber: number;
  raw: string;
  isBullet: boolean;
  spans: AnnotationSpan[];
  slopHits: number;
  unverifiedHits: number;
  proofHits: number;
  weaknessScore: number;
}

export interface RewriteSuggestion {
  id: string;
  original: string;
  detectedIssues: string[];
  template: string;
  exampleRewrite: string;
  whyItWorks: string;
}

export interface ArenaMetrics {
  metricDensity: number;
  techDepth: number;
  originality: number;
  clicheResistance: number;
}

export interface AuditResult {
  rawText: string;
  wordCount: number;
  lineCount: number;
  bulletCount: number;
  signalToNoiseScore: number;
  riskLevel: RiskLevel;
  buzzwordInflationCount: number;
  unverifiedClaimCount: number;
  verifiedProofCount: number;
  hardMetricDensity: number; // 0-100 percentage of substantial lines with hard metrics
  technicalSpecificityIndex: number; // 0-100
  lines: AnalyzedLine[];
  weakestRewrites: RewriteSuggestion[];
  arenaMetrics: ArenaMetrics;
  uniqueTechStack: string[];
  summaryVerdict: string;
}

export interface DrillQuestion {
  id: string;
  index: number;
  sourceLine: string;
  claimType: 'Unverified Metric' | 'AI Buzzword' | 'Architecture Claim' | 'Scale Claim';
  trapQuestion: string;
  whatGoodLooksLike: string;
  extractedKeywords: string[];
}

export interface DrillEvaluation {
  questionId: string;
  answer: string;
  timeUsedSeconds: number;
  timedOut: boolean;
  score: number; // 0-100
  verdict: 'Verified Builder' | 'Plausible, Needs Depth' | 'Red Flag: Hand-Waving';
  concreteNounsFound: string[];
  causalMarkersFound: string[];
  hedgingPenaltiesFound: string[];
  feedback: string;
}
