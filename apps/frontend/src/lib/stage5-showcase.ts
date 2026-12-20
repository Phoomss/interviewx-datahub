export type PresentationMode = 'real' | 'demo';

export const COMMITTEE_DEMO_SECTIONS = [
  { id: 'overview', index: 1, title: '1. Research Overview', subtitle: 'Platform purpose, evidence summary & real vs mock classification' },
  { id: 'scope', index: 2, title: '2. Single Job Experiment Scope', subtitle: 'Configured experiment profiles & target research boundaries' },
  { id: 'dataset_prep', index: 3, title: '3. Dataset Preparation', subtitle: 'Authentic vs synthetic composition & frozen dataset versions' },
  { id: 'dataset_provenance', index: 4, title: '4. Dataset Quality & Provenance', subtitle: 'Zero-PII safeguards, leakage audit & exact frozen split counts' },
  { id: 'finetuning', index: 5, title: '5. Multi-Model Fine-Tuning', subtitle: 'Approved base model families & QLoRA training overview' },
  { id: 'training_config', index: 6, title: '6. Training Configuration', subtitle: 'Hyperparameters, LoRA rank/alpha, revisions & environment' },
  { id: 'training_diag', index: 7, title: '7. Training Diagnostics', subtitle: 'Recorded training & validation loss curves (diagnostic only)' },
  { id: 'evaluation', index: 8, title: '8. Model Evaluation', subtitle: 'Held-out frozen test split rubric & deterministic validation' },
  { id: 'base_vs_ft', index: 9, title: '9. Base vs Fine-Tuned Comparison', subtitle: 'Paired quality & latency deltas with comparability warnings' },
  { id: 'benchmark', index: 10, title: '10. Multi-Model Benchmark', subtitle: 'Comparable benchmark visualization & single-metric ranking' },
  { id: 'rubric_evidence', index: 11, title: '11. Explainable Rubric & Expert Evidence', subtitle: 'Quote grounding validation & authentic human expert reviews' },
  { id: 'findings', index: 12, title: '12. Research Findings', subtitle: 'Researcher-authored interpretations separated from raw metrics' },
  { id: 'limitations', index: 13, title: '13. Experimental Limitations', subtitle: 'Offline boundaries, sample sizes & unverified external steps' },
  { id: 'reproducibility', index: 14, title: '14. Reproducibility & Supporting Evidence', subtitle: 'Contract v1.0.0 checksums, lineage & report exports' },
] as const;

export function evidenceBadgeMeta(verificationStatus?: string, isMock?: boolean) {
  if (isMock || verificationStatus === 'MOCK_UNVERIFIED') {
    return {
      label: 'MOCK / UNVERIFIED',
      className: 'bg-amber-50 text-amber-900 border-amber-300',
    };
  }
  if (verificationStatus === 'VERIFIED_REAL_EVIDENCE') {
    return {
      label: 'VERIFIED REAL EVIDENCE',
      className: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    };
  }
  if (verificationStatus === 'FAILED_OR_INVALID') {
    return {
      label: 'FAILED / INVALID',
      className: 'bg-rose-50 text-rose-800 border-rose-300',
    };
  }
  if (verificationStatus === 'REAL_UNVERIFIED') {
    return {
      label: 'REAL (INCOMPLETE VERIFICATION)',
      className: 'bg-sky-50 text-sky-800 border-sky-300',
    };
  }
  return {
    label: 'HISTORICAL / UNVERIFIED',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  };
}

export function formatOptionalValue(value: unknown, unit = ''): string {
  if (value === null || value === undefined || value === '') return 'UNAVAILABLE';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'UNAVAILABLE';
    return unit ? `${value} ${unit}` : String(value);
  }
  return unit ? `${String(value)} ${unit}` : String(value);
}
