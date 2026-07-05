/**
 * Embedding layer: lazy-loads Xenova/all-MiniLM-L6-v2 in the browser,
 * produces 384-dim vectors, and supports Matryoshka-style slicing to
 * arbitrary lower dimensions with L2 renormalization.
 */

type Pipeline = {
  (text: string, options: { pooling: string; normalize: boolean }): Promise<{ data: Float32Array }>;
};

let pipelinePromise: Promise<Pipeline> | null = null;

/** Lazily initialize the feature-extraction pipeline (cached across calls). */
function getPipeline(): Promise<Pipeline> {
  if (!pipelinePromise) {
    pipelinePromise = (async () => {
      const { pipeline } = await import('@xenova/transformers');
      const pipe = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
        revision: 'main',
      });
      return pipe as unknown as Pipeline;
    })();
  }
  return pipelinePromise;
}

/** Embed text → full 384-dim Float32Array (mean-pooled, L2-normalized). */
export async function embedFull(text: string): Promise<Float32Array> {
  const pipe = await getPipeline();
  const result = await pipe(text, { pooling: 'mean', normalize: true });
  return new Float32Array(result.data);
}

/**
 * Matryoshka-style slice: take the first `dim` components of a 384-dim
 * vector and L2-renormalize. The result lives in a different vector space
 * than the full 384-dim embedding — they are NOT comparable.
 */
export function sliceAndRenormalize(full384: Float32Array, dim: number): Float32Array {
  const sliced = full384.slice(0, dim);
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    norm += sliced[i] * sliced[i];
  }
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < dim; i++) {
      sliced[i] /= norm;
    }
  }
  return sliced;
}

/**
 * Embed text at a specific dimensionality.
 * - dim=384 → returns the full MiniLM output
 * - dim<384 → returns a Matryoshka slice + renormalization
 */
export async function embedAtDim(text: string, dim: number): Promise<Float32Array> {
  const full = await embedFull(text);
  if (dim >= 384) return full;
  return sliceAndRenormalize(full, dim);
}

/** Cosine similarity between two same-dim vectors (both assumed L2-normalized). */
export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}
