import { AnalyzedLine, AuditResult, DrillEvaluation, DrillQuestion } from '../types/audit';

function extractKeywordsFromLine(line: string): string[] {
  const words = line
    .replace(/[^a-zA-Z0-9.+/-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const stop = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'across', 'using',
    'built', 'developed', 'created', 'improved', 'increased', 'reduced', 'team',
    'system', 'application', 'platform', 'solution', 'project', 'worked',
  ]);
  return Array.from(new Set(words.filter((w) => !stop.has(w.toLowerCase())))).slice(0, 6);
}

function buildQuestionForLine(line: AnalyzedLine, index: number): DrillQuestion {
  const cleanLine = line.raw.replace(/^[\s•\-*]+/, '').trim();
  const lower = cleanLine.toLowerCase();
  const slopMatch = line.spans.find((s) => s.kind === 'slop');
  const unverifiedMatch = line.spans.find((s) => s.kind === 'unverified');
  const keywords = extractKeywordsFromLine(cleanLine);

  if (unverifiedMatch) {
    const claim = unverifiedMatch.text;
    const isScale = /million|thousand|scale|traffic|enterprise|zero|100%/i.test(claim);
    return {
      id: `drill-q-${index + 1}`,
      index: index + 1,
      sourceLine: cleanLine,
      claimType: isScale ? 'Scale Claim' : 'Unverified Metric',
      trapQuestion: isScale
        ? `You claim "${claim}" here. What was your exact concurrency (req/s), dataset size, and the first bottleneck that broke under load testing?`
        : `You wrote "${claim}". Walk me through the exact before-and-after baseline, which profiler or query plan proved it, and what trade-off you accepted.`,
      whatGoodLooksLike:
        'Name the exact baseline number, measurement tool (e.g., k6, EXPLAIN ANALYZE, Lighthouse), root bottleneck, and engineering trade-off.',
      extractedKeywords: keywords,
    };
  }

  if (slopMatch) {
    return {
      id: `drill-q-${index + 1}`,
      index: index + 1,
      sourceLine: cleanLine,
      claimType: 'AI Buzzword',
      trapQuestion: `Strip away "${slopMatch.text}"—what exact file, data structure, or API contract did YOU personally write here, and what failed on your first attempt?`,
      whatGoodLooksLike:
        'Drop buzzwords and cite specific modules, schema/algorithm decisions, failure modes, and concrete debugging steps.',
      extractedKeywords: keywords,
    };
  }

  if (lower.includes('redis') || lower.includes('cache') || lower.includes('postgres') || lower.includes('sql') || lower.includes('db')) {
    return {
      id: `drill-q-${index + 1}`,
      index: index + 1,
      sourceLine: cleanLine,
      claimType: 'Architecture Claim',
      trapQuestion: `In this storage/caching claim, how did you handle cache invalidation, stale reads, or connection exhaustion during traffic spikes?`,
      whatGoodLooksLike:
        'Explain TTL/invalidation strategy, pool sizing or lock behavior, and measurable impact on p95/p99 latency.',
      extractedKeywords: keywords,
    };
  }

  if (lower.includes('ai') || lower.includes('llm') || lower.includes('ml') || lower.includes('model') || lower.includes('rag')) {
    return {
      id: `drill-q-${index + 1}`,
      index: index + 1,
      sourceLine: cleanLine,
      claimType: 'Architecture Claim',
      trapQuestion: `How did you evaluate hallucination/error rates on this ML/AI pipeline? Give me the confusion matrix, chunking size, or offline eval score.`,
      whatGoodLooksLike:
        'State dataset size, evaluation metric (F1, MRR, latency), failure cases observed, and why you chose that architecture.',
      extractedKeywords: keywords,
    };
  }

  return {
    id: `drill-q-${index + 1}`,
    index: index + 1,
    sourceLine: cleanLine,
    claimType: 'Architecture Claim',
    trapQuestion: `If we delete this component tomorrow and ask you to rebuild it in 2 hours, what is the hardest edge case or failure mode you had to solve here?`,
    whatGoodLooksLike:
      'Describe a real production edge case, why a naive approach failed, and the measurable outcome of your fix.',
    extractedKeywords: keywords,
  };
}

export function generateDefenseDrill(audit: AuditResult): DrillQuestion[] {
  const candidates = audit.lines
    .filter((l) => {
      const trimmed = l.raw.trim();
      // Exclude short headers, emails, URLs only, or name lines
      if (trimmed.length < 30) return false;
      if (/^(summary|experience|education|skills|projects|certifications)/i.test(trimmed)) return false;
      return l.isBullet || l.unverifiedHits > 0 || l.slopHits > 0 || l.proofHits > 0;
    })
    .sort((a, b) => {
      // Prioritize unverified claims & buzzword-heavy bullets first, then bold technical claims
      const aScore = a.unverifiedHits * 5 + a.slopHits * 4 + (a.proofHits > 0 ? 1 : 0);
      const bScore = b.unverifiedHits * 5 + b.slopHits * 4 + (b.proofHits > 0 ? 1 : 0);
      if (bScore !== aScore) return bScore - aScore;
      return b.raw.length - a.raw.length;
    });

  const selected = candidates.slice(0, 5);

  // Fallback if resume is very short so we always provide 5 meaningful stress-test questions
  const fallbackLines: string[] = [
    'Primary backend or API architecture decision in your flagship project',
    'Database schema, indexing strategy, and query latency bottleneck',
    'Error handling, retries, and observability under partial system failure',
    'Automated testing strategy and toughest bug caught before deployment',
    'Biggest engineering trade-off made due to time or compute constraints',
  ];

  const questions = selected.map((line, idx) => buildQuestionForLine(line, idx));

  while (questions.length < 5) {
    const idx = questions.length;
    const syntheticLine: AnalyzedLine = {
      lineNumber: idx + 1,
      raw: fallbackLines[idx],
      isBullet: true,
      spans: [],
      slopHits: 0,
      unverifiedHits: 1,
      proofHits: 0,
      weaknessScore: 2,
    };
    questions.push(buildQuestionForLine(syntheticLine, idx));
  }

  return questions;
}

const CONCRETE_TECH_NOUNS = [
  'redis', 'postgres', 'postgresql', 'sqlite', 'mysql', 'mongo', 'mongodb', 'kafka',
  'rabbitmq', 'grpc', 'http', 'tcp', 'udp', 'websocket', 'webrtc', 'index', 'b-tree',
  'hash', 'cache', 'ttl', 'lru', 'eviction', 'queue', 'worker', 'thread', 'async',
  'mutex', 'lock', 'deadlock', 'race', 'pool', 'pgbouncer', 'connection', 'timeout',
  'retry', 'backoff', 'circuit', 'rate', 'bucket', 'token', 'jwt', 'oauth', 'cors',
  'schema', 'migration', 'partition', 'shard', 'replica', 'wal', 'transaction', 'acid',
  'profiler', 'flamegraph', 'benchmark', 'k6', 'wrk', 'locust', 'lighthouse', 'explain',
  'analyze', 'p95', 'p99', 'latency', 'throughput', 'rps', 'qps', 'memory', 'heap',
  'oom', 'gc', 'cpu', 'bundle', 'chunk', 'memo', 'virtual', 'docker', 'container',
  'kubernetes', 'pod', 'nginx', 'proxy', 'cdn', 'onnx', 'faiss', 'embedding', 'cosine',
  'precision', 'recall', 'f1', 'eval', 'baseline', 'regression', 'pytest', 'vitest',
  'playwright', 'ci', 'pipeline', 'webhook', 'idempotency', 'payload', 'json', 'protobuf',
];

const CAUSAL_MARKERS = [
  'because', 'due to', 'trade-off', 'tradeoff', 'measured', 'benchmarked', 'profiled',
  'observed', 'caused by', 'instead of', 'rather than', 'compared to', 'at the cost of',
  'therefore', 'consequently', 'diagnosed', 'root cause', 'bottleneck', 'under load',
  'verified', 'dropped from', 'reduced from', 'increased from', 'when we tested',
];

const HEDGING_MARKERS = [
  'basically', 'kind of', 'sort of', 'just used', 'simply', 'stuff', 'things',
  'somehow', 'probably', 'maybe', 'i think', 'guess', 'chatgpt', 'followed a tutorial',
  'copied', 'magic', 'automatically', 'seamless', 'synergy', 'robust', 'cutting-edge',
  'etc', 'you know', 'whatever',
];

export function evaluateDrillAnswer(
  question: DrillQuestion,
  answer: string,
  timeUsedSeconds: number,
  timedOut: boolean
): DrillEvaluation {
  const trimmed = answer.trim();
  const lower = trimmed.toLowerCase();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  if (wordCount < 5) {
    return {
      questionId: question.id,
      answer: trimmed,
      timeUsedSeconds,
      timedOut,
      score: 8,
      verdict: 'Red Flag: Hand-Waving',
      concreteNounsFound: [],
      causalMarkersFound: [],
      hedgingPenaltiesFound: wordCount === 0 ? ['No answer submitted'] : ['Too brief (<5 words)'],
      feedback: timedOut
        ? 'Timer expired before concrete engineering reasoning was provided. Practice defending metrics in under 30 seconds.'
        : 'Answer is too short to substantiate the resume claim. State the exact mechanism, baseline, and trade-off.',
    };
  }

  const concreteNounsFound = CONCRETE_TECH_NOUNS.filter((noun) =>
    new RegExp(`\\b${noun.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)
  );

  // Also credit numeric measurements with units
  const numericMatches = trimmed.match(/\b\d+(?:\.\d+)?\s*(?:ms|s|%|mb|gb|kb|req\/s|rps|qps|rows|users|tests|mb\/s|x)?\b/gi) || [];
  const hasMeasurements = numericMatches.length > 0;

  const causalMarkersFound = CAUSAL_MARKERS.filter((marker) => lower.includes(marker));
  const hedgingPenaltiesFound = HEDGING_MARKERS.filter((hedge) =>
    new RegExp(`\\b${hedge.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)
  );

  let score = 26;
  score += Math.min(34, concreteNounsFound.length * 9);
  score += Math.min(24, causalMarkersFound.length * 10);
  score += hasMeasurements ? 14 : 0;
  score += wordCount >= 18 ? 6 : 0;
  score -= hedgingPenaltiesFound.length * 11;
  if (timedOut && wordCount < 15) score -= 8;

  score = Math.max(5, Math.min(99, Math.round(score)));

  let verdict: DrillEvaluation['verdict'] = 'Red Flag: Hand-Waving';
  let feedback =
    'Relies on vague hedging or lacks concrete mechanisms. Hiring managers will flag this as superficial or AI-padded.';

  if (score >= 72) {
    verdict = 'Verified Builder';
    feedback =
      'Strong defense: combines specific technical nouns, causal engineering reasoning, and measurable grounding under pressure.';
  } else if (score >= 46) {
    verdict = 'Plausible, Needs Depth';
    feedback =
      'You referenced relevant tech, but strengthen causal proof ("because", "measured", "trade-off") and include concrete before/after numbers.';
  }

  return {
    questionId: question.id,
    answer: trimmed,
    timeUsedSeconds,
    timedOut,
    score,
    verdict,
    concreteNounsFound: Array.from(new Set([...concreteNounsFound, ...numericMatches.slice(0, 3)])),
    causalMarkersFound,
    hedgingPenaltiesFound,
    feedback,
  };
}
