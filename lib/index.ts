/**
 * Vector index: a typed wrapper around Map<docId, Float32Array>.
 * Blue uses 256-dim vectors; Green uses 384-dim vectors.
 * Only the serving index handles queries.
 */

import { VectorIndex, BLUE_DIM, GREEN_DIM } from './types';
import { cosineSimilarity } from './embeddings';

export function createBlueIndex(): VectorIndex {
  return {
    label: 'blue',
    serving: true,
    dim: BLUE_DIM,
    vectors: new Map(),
    isBuildComplete: false,
  };
}

export function createGreenIndex(): VectorIndex {
  return {
    label: 'green',
    serving: false,
    dim: GREEN_DIM,
    vectors: new Map(),
    isBuildComplete: false,
  };
}

export function insertVector(index: VectorIndex, docId: string, vec: Float32Array): void {
  if (vec.length !== index.dim) {
    throw new Error(
      `Dimension mismatch: index expects ${index.dim}-dim vectors, got ${vec.length}-dim`
    );
  }
  index.vectors.set(docId, vec);
}

/** Search an index with a query vector, returning top-K results sorted by cosine similarity. */
export function searchIndex(
  index: VectorIndex,
  queryVec: Float32Array,
  k: number
): { docId: string; score: number }[] {
  if (queryVec.length !== index.dim) {
    throw new Error(
      `Query dim ${queryVec.length} does not match index dim ${index.dim}`
    );
  }
  const scored: { docId: string; score: number }[] = [];
  index.vectors.forEach((vec, docId) => {
    scored.push({ docId, score: cosineSimilarity(queryVec, vec) });
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

/**
 * Promote Green to serving, demote Blue.
 * This is the atomic pointer swap in a real blue-green deployment.
 */
export function promoteGreen(blue: VectorIndex, green: VectorIndex): void {
  blue.serving = false;
  green.serving = true;
}

/** Roll back: restore Blue as the serving index. */
export function rollbackToBlue(blue: VectorIndex, green: VectorIndex): void {
  green.serving = false;
  blue.serving = true;
}

export function getServingIndex(blue: VectorIndex, green: VectorIndex): VectorIndex {
  return green.serving ? green : blue;
}
