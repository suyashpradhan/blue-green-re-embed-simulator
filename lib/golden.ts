/**
 * Golden queries for validating the Green index before promotion.
 * Each query has an expected top-ranking docId — chosen so the
 * semantic match is strong and unambiguous.
 *
 * Validation computes Recall@K: the fraction of golden queries whose
 * expected docId appears in the top-K results.
 */

import { GoldenQuery, ValidationResult, VectorIndex, VALIDATION_K } from './types';
import { embedAtDim, cosineSimilarity } from './embeddings';

export const GOLDEN_QUERIES: GoldenQuery[] = [
  {
    query: 'How does sourdough fermentation work?',
    expectedDocId: 'ck-01',
    rationale: 'Direct match to the sourdough starter doc',
  },
  {
    query: 'What is Matryoshka embedding truncation?',
    expectedDocId: 'ml-02',
    rationale: 'The Matryoshka representation learning doc',
  },
  {
    query: 'Places to visit on the Amalfi Coast in Italy',
    expectedDocId: 'tr-02',
    rationale: 'The Amalfi Coast travel doc',
  },
  {
    query: 'React hooks for state management',
    expectedDocId: 'fe-01',
    rationale: 'The React hooks doc mentions useState',
  },
  {
    query: 'Why do you need to re-embed when switching models?',
    expectedDocId: 'ml-04',
    rationale: 'The re-embedding necessity doc',
  },
];

/**
 * Validate a single golden query against an index.
 * Embeds at the index's dimensionality, searches, and checks rank.
 */
export async function validateQuery(
  gq: GoldenQuery,
  index: VectorIndex
): Promise<ValidationResult> {
  const queryVec = await embedAtDim(gq.query, index.dim);

  // Rank all docs by cosine similarity
  const scored: { docId: string; score: number }[] = [];
  index.vectors.forEach((vec, docId) => {
    scored.push({ docId, score: cosineSimilarity(queryVec, vec) });
  });
  scored.sort((a, b) => b.score - a.score);

  const topK = scored.slice(0, VALIDATION_K);
  const rankIdx = topK.findIndex((r) => r.docId === gq.expectedDocId);
  const foundRank = rankIdx >= 0 ? rankIdx + 1 : null;

  return {
    query: gq.query,
    expectedDocId: gq.expectedDocId,
    passed: foundRank !== null,
    foundRank,
    topK,
  };
}

/**
 * Run all golden queries and compute Recall@K.
 * Returns individual results plus the aggregate recall score.
 */
export async function validateAll(
  index: VectorIndex
): Promise<{ results: ValidationResult[]; recall: number }> {
  const results: ValidationResult[] = [];
  for (const gq of GOLDEN_QUERIES) {
    results.push(await validateQuery(gq, index));
  }
  const passed = results.filter((r) => r.passed).length;
  return { results, recall: passed / results.length };
}
