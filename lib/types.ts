/* ── Core types for the Blue-Green Re-Embed Simulator ── */

export interface CorpusDoc {
  id: string;
  text: string;
  cluster: string;
}

/** A vector index: maps docId → embedding vector, with a serving flag and dimensionality. */
export interface VectorIndex {
  label: 'blue' | 'green';
  serving: boolean;
  dim: number;
  vectors: Map<string, Float32Array>;
  isBuildComplete: boolean;
}

export interface GoldenQuery {
  query: string;
  expectedDocId: string;
  /** Short description of why this doc should rank high */
  rationale: string;
}

export interface ValidationResult {
  query: string;
  expectedDocId: string;
  passed: boolean;
  /** 1-based rank of the expected doc in the top-K results, or null if not found */
  foundRank: number | null;
  topK: { docId: string; score: number }[];
}

export interface QueryResult {
  query: string;
  servedBy: 'blue' | 'green';
  dim: number;
  results: { docId: string; score: number; text: string }[];
}

export interface DualWriteEvent {
  docId: string;
  text: string;
  timestamp: number;
}

export interface TimelineEntry {
  phase: Phase;
  label: string;
  detail: string;
}

/**
 * Phase 0: Idle — Blue serving, Green empty
 * Phase 1: Build started — pipeline embedding docs into Green
 * Phase 2: Build running + dual-write of a new doc
 * Phase 3: Build complete — validate button available
 * Phase 4: Validation passed — promote button enabled
 * Phase 5: Promoted — Green serving, Blue kept as fallback
 * Phase 6: Rollback — Blue serving again
 */
export type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const PHASE_LABELS: Record<Phase, string> = {
  0: 'Idle',
  1: 'Building',
  2: 'Dual-write',
  3: 'Built',
  4: 'Validated',
  5: 'Promoted',
  6: 'Rolled back',
};

export const PHASE_DETAILS: Record<Phase, string> = {
  0: 'Blue index is serving queries at 256 dimensions. Green index is empty, waiting for a re-embed.',
  1: 'Pipeline is embedding corpus documents into Green at full 384 dimensions. Blue continues serving all queries.',
  2: 'A new document arrived while Green was still building — it was dual-written to both indices at their respective dimensions, keeping Green fresh.',
  3: 'Green build is complete. Run validation with golden queries to check retrieval quality before promoting.',
  4: 'Validation passed the Recall@5 threshold. Green is safe to promote to serving.',
  5: 'Green is now the serving index. Blue is kept as a rollback fallback — its old 256-dim vectors are still intact.',
  6: 'Rolled back to Blue. Green was demoted and Blue is serving again. This is the safety net in action.',
};

export const BLUE_DIM = 256;
export const GREEN_DIM = 384;
export const VALIDATION_K = 5;
export const RECALL_THRESHOLD = 0.8;
