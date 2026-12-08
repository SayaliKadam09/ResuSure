import {
  AnalyzedLine,
  AnnotationSpan,
  AuditResult,
  RewriteSuggestion,
  RiskLevel,
  SignalKind,
} from '../types/audit';

interface PatternRule {
  pattern: RegExp;
  kind: SignalKind;
  label: string;
  reason: string;
}

const SLOP_RULES: PatternRule[] = [
  {
    pattern: /\b(spearheaded(?:\s+\w+){0,2}\s+synergy|synergiz(?:e|ed|ing)|cross-functional synergy|synergy)\b/gi,
    kind: 'slop',
    label: 'AI Cliché',
    reason: 'Classic LLM filler ("synergy"/"spearheaded") with zero verifiable engineering scope.',
  },
  {
    pattern: /\b(spearheaded|orchestrated|pioneered|revolutioniz(?:e|ed|ing)|championed)\b/gi,
    kind: 'slop',
    label: 'Inflated Verb',
    reason: 'Overused generative-AI action verb; replace with what you actually coded, benchmarked, or shipped.',
  },
  {
    pattern: /\b(leveraged?\s+cutting-edge|cutting-edge|next-generation|state-of-the-art|world-class|best-in-class|game-changing|revolutionary|transformative|visionary|holistic|paradigm(?:\s+shift)?)\b/gi,
    kind: 'slop',
    label: 'Hype Adjective',
    reason: 'Subjective marketing fluff—engineers name the exact algorithm, protocol, or constraint instead.',
  },
  {
    pattern: /\b(robust\s+and\s+scalable|seamless\s+integration|seamlessly\s+integrated|end-to-end\s+solution|innovative\s+solutions?|dynamic\s+environment|fast-paced\s+environment)\b/gi,
    kind: 'slop',
    label: 'Boilerplate Phrase',
    reason: 'Generic template phrasing found in 80%+ of AI-generated resumes without architecture specifics.',
  },
  {
    pattern: /\b(passionate\s+self-starter|results-driven|detail-oriented|team\s+player|think\s+outside\s+the\s+box|thought\s+leadership|go-getter|hardworking)\b/gi,
    kind: 'slop',
    label: 'Soft-Skill Filler',
    reason: 'Unfalsifiable personality claim—demonstrate rigor through shipped artifacts and metrics.',
  },
  {
    pattern: /\b(fostered\s+innovation|driving\s+digital\s+transformation|empowered\s+stakeholders|streamlined\s+workflows|maximized\s+efficiency|unlock(?:ed|ing)\s+value|delve(?:d)?\s+into)\b/gi,
    kind: 'slop',
    label: 'LLM Executive Speak',
    reason: 'Reads like ChatGPT corporate prose rather than concrete engineering work.',
  },
  {
    pattern: /\b(utiliz(?:e|ed|ing)|meticulously|unwavering|myriad|tapestry|beacon)\b/gi,
    kind: 'slop',
    label: 'AI Lexical Tell',
    reason: 'High-frequency LLM vocabulary marker; prefer plain direct verbs ("used", "built", "wrote").',
  },
  {
    pattern: /\b(ai-powered|blockchain-enabled|cloud-native\s+ecosystem)\b/gi,
    kind: 'slop',
    label: 'Buzzword Wrapper',
    reason: 'Empty tech wrapper unless paired with model/latency/cost or protocol details.',
  },
];

const UNVERIFIED_RULES: PatternRule[] = [
  {
    pattern: /\b(improved|increased|boosted|enhanced|optimized|accelerated|reduced)\s+(?:overall\s+)?(?:performance|efficiency|productivity|speed|engagement|revenue|scalability)\s+by\s+\d+(?:\.\d+)?%?(?:\s+or\s+more)?/gi,
    kind: 'unverified',
    label: 'Unverified Delta',
    reason: 'Claims a percentage gain without stating baseline, measurement tool, sample size, or bottleneck.',
  },
  {
    pattern: /\b(\d+x\s+(?:faster|improvement|growth|scale|throughput)|100%\s+(?:accuracy|uptime|coverage|bug-free)|zero\s+(?:downtime|latency|bugs|errors))\b/gi,
    kind: 'unverified',
    label: 'Absolute / Multiplier Claim',
    reason: 'Extreme multiplier or 100%/zero claim lacks test harness, time window, or production evidence.',
  },
  {
    pattern: /\b(millions\s+of\s+(?:users|requests|records)|thousands\s+of\s+(?:users|clients)|enterprise-grade|production-grade|massive\s+scale|high\s+traffic)\b/gi,
    kind: 'unverified',
    label: 'Unsupported Scale Claim',
    reason: 'Vague scale descriptor—specify exact QPS/DAU, dataset size in GB/rows, and concurrency.',
  },
  {
    pattern: /\b(single-handedly|solely\s+responsible|architected\s+from\s+scratch|led\s+a\s+team\s+of\s+\d+\+?\s+(?:engineers|developers|members))\b/gi,
    kind: 'unverified',
    label: 'Scope / Ownership Claim',
    reason: 'Bold ownership claim that interviewers will immediately probe for exact PRs and trade-offs.',
  },
  {
    pattern: /\b(expert\s+in|mastery\s+of|deep\s+expertise\s+in|proficient\s+in\s+all)\b/gi,
    kind: 'unverified',
    label: 'Self-Assessed Mastery',
    reason: 'Self-declared expertise without shipped code, benchmarks, or complex problem evidence.',
  },
];

const PROOF_RULES: PatternRule[] = [
  {
    pattern: /\b\d[\d,]*(?:\.\d+)?\s*(?:ms|µs|us|ns|req\/s|rps|qps|ops\/s|tps|fps|kb|mb|gb|tb|pb|ghz|mhz)\b/gi,
    kind: 'proof',
    label: 'Hard Telemetry Metric',
    reason: 'Concrete quantitative engineering measurement with explicit units.',
  },
  {
    pattern: /\b(?:p50|p95|p99|p99\.9)\b(?:\s*(?:latency|of|<|>|=|:)?\s*\d+(?:\.\d+)?\s*(?:ms|s)?)?/gi,
    kind: 'proof',
    label: 'Percentile Benchmark',
    reason: 'Tail-latency percentile (p95/p99) shows real systems profiling discipline.',
  },
  {
    pattern: /\b(?:from\s+\d[\d,]*(?:\.\d+)?(?:\s*(?:ms|s|mb|gb|req\/s)|%)?\s+to\s+\d[\d,]*(?:\.\d+)?(?:\s*(?:ms|s|mb|gb|req\/s)|%)?|\d[\d,]*(?:\.\d+)?(?:\s*(?:ms|s|mb|gb)|%)\s*(?:->|→)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:ms|s|mb|gb)|%))/gi,
    kind: 'proof',
    label: 'Baseline → After Delta',
    reason: 'Explicit before-and-after measurement proves real optimization impact.',
  },
  {
    pattern: /\b(?:github\.com\/[\w.-]+(?:\/[\w.-]+)?|npmjs\.com\/[\w./-]+|pypi\.org\/[\w./-]+|arxiv\.org\/[\w./-]+|cve-\d{4}-\d+)\b/gi,
    kind: 'proof',
    label: 'Verifiable Artifact Link',
    reason: 'External public artifact or repository link enables direct proof-of-work inspection.',
  },
  {
    pattern: /\b\d[\d,]*\s*(?:\+\s*)?(?:unit\s+tests|integration\s+tests|e2e\s+tests|prs\s+merged|commits|stars|downloads|forks|concurrent\s+connections|shards|partitions|endpoints|migrations)\b/gi,
    kind: 'proof',
    label: 'Verifiable Engineering Count',
    reason: 'Specific count tied to tangible software engineering deliverables.',
  },
  {
    pattern: /\b(?:redis|postgresql|postgres|sqlite|clickhouse|kafka|rabbitmq|grpc|protobuf|websockets?|webrtc|ebpf|docker|kubernetes|k8s|terraform|prometheus|grafana|opentelemetry|flamegraph|wrk|k6|locust|lighthouse|playwright|vitest|pytest|rust|golang|go\s+routines|goroutines|tokio|wasm|webassembly|cuda|pytorch|onnx|faiss|pgvector|oauth2|jwt|raft|paxos|wal|b-tree|lsm-tree|bloom\s+filter|token\s+bucket|rate\s+limiter|dead-letter\s+queue|idempotency\s+key|connection\s+pool(?:ing)?|pgbouncer|nginx|envoy|github\s+actions|ci\/cd)\b/gi,
    kind: 'proof',
    label: 'Concrete Tech Primitive',
    reason: 'Specific infrastructure, protocol, or systems primitive demonstrating hands-on implementation.',
  },
];

export const TECH_DICTIONARY: string[] = [
  'TypeScript', 'JavaScript', 'React', 'Next.js', 'Vite', 'Node.js', 'Python', 'FastAPI',
  'Django', 'Go', 'Rust', 'C++', 'Java', 'Spring Boot', 'PostgreSQL', 'Postgres', 'SQLite',
  'MySQL', 'MongoDB', 'Redis', 'ClickHouse', 'Kafka', 'RabbitMQ', 'gRPC', 'GraphQL',
  'WebSockets', 'WebRTC', 'Docker', 'Kubernetes', 'Terraform', 'AWS', 'GCP', 'Nginx',
  'Envoy', 'Prometheus', 'Grafana', 'OpenTelemetry', 'PyTorch', 'TensorFlow', 'CUDA',
  'ONNX', 'FAISS', 'pgvector', 'GitHub Actions', 'Playwright', 'Vitest', 'Pytest',
  'eBPF', 'WebAssembly', 'WASM', 'OAuth2', 'JWT', 'Tailwind', 'Linux', 'PgBouncer',
  'k6', 'Locust', 'wrk', 'Celery', 'Tokio', 'SIMD',
];

function collectMatches(line: string, rules: PatternRule[]): AnnotationSpan[] {
  const spans: AnnotationSpan[] = [];
  for (const rule of rules) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(line)) !== null) {
      if (match[0].trim().length === 0) {
        regex.lastIndex += 1;
        continue;
      }
      spans.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        kind: rule.kind,
        label: rule.label,
        reason: rule.reason,
      });
    }
  }
  return spans;
}

function resolveOverlaps(spans: AnnotationSpan[]): AnnotationSpan[] {
  // Priority: proof > slop > unverified when overlapping, or longer span
  const priority: Record<SignalKind, number> = { proof: 3, slop: 2, unverified: 1 };
  const sorted = [...spans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (priority[b.kind] !== priority[a.kind]) return priority[b.kind] - priority[a.kind];
    return b.end - b.start - (a.end - a.start);
  });

  const resolved: AnnotationSpan[] = [];
  for (const span of sorted) {
    const overlaps = resolved.some(
      (existing) => !(span.end <= existing.start || span.start >= existing.end)
    );
    if (!overlaps) {
      resolved.push(span);
    }
  }
  return resolved.sort((a, b) => a.start - b.start);
}

function extractUniqueTech(text: string): string[] {
  const found: string[] = [];
  for (const tech of TECH_DICTIONARY) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      found.push(tech);
    }
  }
  return found;
}

function buildRewriteForLine(line: AnalyzedLine, idx: number): RewriteSuggestion {
  const cleanOriginal = line.raw.replace(/^[\s•\-*]+/, '').trim();
  const issues = Array.from(
    new Set(
      line.spans
        .filter((s) => s.kind !== 'proof')
        .map((s) => `${s.label}: "${s.text}"`)
    )
  );

  const lower = cleanOriginal.toLowerCase();
  let template =
    '[Past-Tense Action] [Specific Component/Service] using [Concrete Tech Stack], reducing/increasing [Exact Metric] from [Baseline] to [Result] (verified via [Benchmark/Tool]).';
  let exampleRewrite =
    'Rewrote checkout session cache in Go + Redis pipelining, cutting p99 read latency from 148ms to 19ms under 3,200 req/s k6 load tests.';
  let whyItWorks =
    'Replaces vague leadership adjectives with a named system component, concrete stack, baseline-to-result delta, and verification method.';

  if (/\b(?:ai|ai-powered|ml|model|nlp|llm|rag)\b/i.test(lower)) {
    template =
      'Built [Model/Pipeline Architecture] on [Dataset Size & Domain]; achieved [Metric e.g. 0.89 F1 / 38ms inference] vs. [Baseline] via [Evaluation Harness].';
    exampleRewrite =
      'Fine-tuned DeBERTa-v3-small classifier on 14,200 labeled support tickets; improved macro-F1 from 0.71 to 0.88 at 24ms p95 CPU latency via ONNX Runtime.';
    whyItWorks =
      'Replaces "AI-powered" hype with exact model family, dataset scale, evaluation metric, and inference latency.';
  } else if (/\b(?:database|backend|api|apis|scal|microservice|cloud-native|uptime)\b/i.test(lower)) {
    template =
      'Engineered [API/DB Change] in [Language/DB], resolving [Specific Bottleneck] and improving [p95/Throughput] from [X] to [Y] across [N] endpoints.';
    exampleRewrite =
      'Added composite B-tree index and PgBouncer transaction pooling on Postgres orders table, cutting query p95 from 410ms to 34ms across 18 checkout endpoints.';
    whyItWorks =
      'Demonstrates systems ownership by naming the root bottleneck, storage primitive, and measurable before/after delta.';
  } else if (/\b(?:frontend|ui|react|dashboard|user experience)\b/i.test(lower)) {
    template =
      'Shipped [UI Feature/Refactor] in [Framework], reducing [Bundle Size / Render Time / CLS] from [Baseline] to [Target] across [N] user flows.';
    exampleRewrite =
      'Virtualized 12,000-row audit table in React 18 using windowed rendering and memoized selectors, dropping main-thread scripting time from 620ms to 28ms.';
    whyItWorks =
      'Swaps subjective UI adjectives ("seamless", "dynamic") for measurable browser performance telemetry.';
  } else if (/\b(?:team|lead|spearhead|spearheaded|synerg|synergy|cross-functional|orchestrated|stakeholder)\b/i.test(lower)) {
    template =
      'Owned [Specific Deliverable] across [N] services; reviewed [X] PRs and automated [CI/Test Gate], cutting [Failure Rate / Deploy Time] from [A] to [B].';
    exampleRewrite =
      'Owned GitHub Actions CI pipeline and Playwright smoke suite (84 tests) for 4-person sprint team, cutting broken main builds from 22% to 1.5%.';
    whyItWorks =
      'Anchors leadership claims in tangible engineering deliverables, review artifacts, and release reliability.';
  }

  return {
    id: `rewrite-${idx}-${line.lineNumber}`,
    original: cleanOriginal,
    detectedIssues: issues.length > 0 ? issues : ['Low technical specificity & missing measurable baseline'],
    template,
    exampleRewrite,
    whyItWorks,
  };
}

export function analyzeResume(rawText: string): AuditResult {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n');
  const words = normalized.trim() ? normalized.trim().split(/\s+/) : [];
  const wordCount = words.length;

  let totalSlop = 0;
  let totalUnverified = 0;
  let totalProof = 0;
  let bulletCount = 0;
  let substantialLineCount = 0;
  let linesWithHardMetric = 0;

  const analyzedLines: AnalyzedLine[] = rawLines.map((raw, index) => {
    const trimmed = raw.trim();
    const isBullet = /^([•\-*]|\d+\.)\s+/.test(trimmed);
    if (isBullet) bulletCount += 1;

    const slopSpans = collectMatches(raw, SLOP_RULES);
    const unverifiedSpans = collectMatches(raw, UNVERIFIED_RULES);
    const proofSpans = collectMatches(raw, PROOF_RULES);

    const spans = resolveOverlaps([...proofSpans, ...slopSpans, ...unverifiedSpans]);

    const slopHits = spans.filter((s) => s.kind === 'slop').length;
    const unverifiedHits = spans.filter((s) => s.kind === 'unverified').length;
    const proofHits = spans.filter((s) => s.kind === 'proof').length;

    totalSlop += slopHits;
    totalUnverified += unverifiedHits;
    totalProof += proofHits;

    const hasHardNumberWithUnit =
      /\b\d+(?:\.\d+)?\s*(?:ms|µs|us|req\/s|rps|qps|ops\/s|kb|mb|gb|tb|p95|p99)\b/i.test(raw) ||
      /\b(?:from\s+\d+.*\s+to\s+\d+|\d+\s*(?:->|→)\s*\d+)\b/i.test(raw) ||
      /\b\d[\d,]*\s*(?:tests|prs|commits|endpoints|shards|stars)\b/i.test(raw);

    if (trimmed.length >= 25) {
      substantialLineCount += 1;
      if (hasHardNumberWithUnit) {
        linesWithHardMetric += 1;
      }
    }

    const weaknessScore =
      trimmed.length < 18
        ? 0
        : slopHits * 3 + unverifiedHits * 2.5 - proofHits * 1.5 + (isBullet && proofHits === 0 ? 1.5 : 0);

    return {
      lineNumber: index + 1,
      raw,
      isBullet,
      spans,
      slopHits,
      unverifiedHits,
      proofHits,
      weaknessScore,
    };
  });

  const uniqueTechStack = extractUniqueTech(normalized);

  if (wordCount === 0) {
    return {
      rawText,
      wordCount: 0,
      lineCount: 0,
      bulletCount: 0,
      signalToNoiseScore: 0,
      riskLevel: 'Critical',
      buzzwordInflationCount: 0,
      unverifiedClaimCount: 0,
      verifiedProofCount: 0,
      hardMetricDensity: 0,
      technicalSpecificityIndex: 0,
      lines: [],
      weakestRewrites: [],
      arenaMetrics: {
        metricDensity: 0,
        techDepth: 0,
        originality: 0,
        clicheResistance: 0,
      },
      uniqueTechStack: [],
      summaryVerdict: 'Paste a resume or load a sample to run the deterministic X-Ray audit.',
    };
  }

  const hardMetricDensity =
    substantialLineCount > 0
      ? Math.min(100, Math.round((linesWithHardMetric / substantialLineCount) * 165))
      : 0;

  // Technical Specificity Index balances concrete tech tokens + engineering primitives against fluff
  const techTokenDensity = (uniqueTechStack.length * 6.5) + totalProof * 4.2;
  const fluffPenalty = totalSlop * 5.5 + totalUnverified * 3.5;
  const technicalSpecificityIndex = Math.max(
    4,
    Math.min(99, Math.round(32 + techTokenDensity - fluffPenalty * 0.55))
  );

  // Signal-to-Noise Score (0 - 100)
  // Rewards verified engineering proof & hard metric density; heavily penalizes AI-slop & unverified claims
  const proofSignal = Math.min(58, totalProof * 4.8 + hardMetricDensity * 0.28 + uniqueTechStack.length * 1.4);
  const noisePenalty = totalSlop * 6.2 + totalUnverified * 4.8;
  const baseScore = 44 + proofSignal - noisePenalty;
  const signalToNoiseScore = Math.max(4, Math.min(98, Math.round(baseScore)));

  let riskLevel: RiskLevel = 'Low';
  if (signalToNoiseScore < 35 || totalSlop >= 7) {
    riskLevel = 'Critical';
  } else if (signalToNoiseScore < 58 || totalSlop >= 4) {
    riskLevel = 'High';
  } else if (signalToNoiseScore < 76 || totalUnverified >= 3) {
    riskLevel = 'Moderate';
  }

  // Pick top 3 weakest bullet lines (preferring actual bullet points first) for De-Slop Coach
  const bulletWeakLines = analyzedLines.filter(
    (l) => l.isBullet && l.raw.trim().length >= 28 && (l.slopHits > 0 || l.unverifiedHits > 0 || l.proofHits === 0)
  );
  const fallbackWeakLines = analyzedLines.filter(
    (l) => !l.isBullet && l.raw.trim().length >= 28 && (l.slopHits > 0 || l.unverifiedHits > 0)
  );
  const candidateWeakLines = (bulletWeakLines.length >= 3 ? bulletWeakLines : [...bulletWeakLines, ...fallbackWeakLines])
    .sort((a, b) => b.weaknessScore - a.weaknessScore)
    .slice(0, 3);

  const weakestRewrites = candidateWeakLines.map((line, i) => buildRewriteForLine(line, i));

  // Arena 4 metrics (0-100)
  const clicheResistance = Math.max(5, Math.min(99, Math.round(98 - totalSlop * 9 - totalUnverified * 3)));
  const originality = Math.max(
    8,
    Math.min(98, Math.round(50 + totalProof * 3.5 - totalSlop * 7.5 - totalUnverified * 4))
  );
  const arenaMetrics = {
    metricDensity: hardMetricDensity,
    techDepth: technicalSpecificityIndex,
    originality,
    clicheResistance,
  };

  let summaryVerdict = 'High-signal builder profile backed by verifiable telemetry and concrete technical primitives.';
  if (riskLevel === 'Critical') {
    summaryVerdict =
      'Severe AI-slop saturation: high cliché density masks missing baselines, systems primitives, and verifiable outcomes.';
  } else if (riskLevel === 'High') {
    summaryVerdict =
      'Weak signal-to-noise ratio: relies heavily on generic action verbs and unsupported percentage claims.';
  } else if (riskLevel === 'Moderate') {
    summaryVerdict =
      'Mixed evidence: real technologies appear, but several bold claims lack baselines or measurement context.';
  }

  return {
    rawText,
    wordCount,
    lineCount: rawLines.length,
    bulletCount,
    signalToNoiseScore,
    riskLevel,
    buzzwordInflationCount: totalSlop,
    unverifiedClaimCount: totalUnverified,
    verifiedProofCount: totalProof,
    hardMetricDensity,
    technicalSpecificityIndex,
    lines: analyzedLines,
    weakestRewrites,
    arenaMetrics,
    uniqueTechStack,
    summaryVerdict,
  };
}
