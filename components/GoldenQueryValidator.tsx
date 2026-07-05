'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VectorIndex, ValidationResult, RECALL_THRESHOLD, VALIDATION_K } from '@/lib/types';
import { validateAll, GOLDEN_QUERIES } from '@/lib/golden';

interface Props {
  green: VectorIndex;
  onValidationComplete: (passed: boolean, results: ValidationResult[], recall: number) => void;
  disabled: boolean;
}

export default function GoldenQueryValidator({ green, onValidationComplete, disabled }: Props) {
  const [validating, setValidating] = useState(false);
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [recall, setRecall] = useState<number | null>(null);

  const handleValidate = useCallback(async () => {
    setValidating(true);
    setResults([]);
    setRecall(null);

    const { results: valResults, recall: recallScore } = await validateAll(green);
    setResults(valResults);
    setRecall(recallScore);
    setValidating(false);

    onValidationComplete(recallScore >= RECALL_THRESHOLD, valResults, recallScore);
  }, [green, onValidationComplete]);

  return (
    <div className="rounded-lg border border-chrome bg-slate/40 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-mono text-sm text-bright">Golden Query Validation</h3>
          <p className="text-xs text-dim mt-0.5">
            {GOLDEN_QUERIES.length} queries · Recall@{VALIDATION_K} ≥ {RECALL_THRESHOLD} to pass
          </p>
        </div>
        <button
          onClick={handleValidate}
          disabled={disabled || validating}
          className="px-3 py-1.5 rounded-lg bg-idx-green/15 border border-idx-green/30 text-idx-green text-xs font-mono
            hover:bg-idx-green/25 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {validating ? 'Validating…' : 'Validate Green'}
        </button>
      </div>

      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-2"
          >
            {results.map((r, i) => (
              <motion.div
                key={r.query}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.12 }}
                className={`flex items-start gap-2 p-2 rounded-md border text-xs ${
                  r.passed
                    ? 'border-pass/20 bg-pass/5'
                    : 'border-fail/20 bg-fail/5'
                }`}
              >
                <span className={`flex-shrink-0 font-mono font-bold ${r.passed ? 'text-pass' : 'text-fail'}`}>
                  {r.passed ? '✓ PASS' : '✗ FAIL'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-soft truncate">&ldquo;{r.query}&rdquo;</p>
                  <p className="text-dim mt-0.5">
                    Expected: <span className="font-mono text-accent">{r.expectedDocId}</span>
                    {r.foundRank !== null
                      ? <span> · Found at rank {r.foundRank}</span>
                      : <span> · Not in top-{VALIDATION_K}</span>
                    }
                  </p>
                </div>
              </motion.div>
            ))}

            {recall !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: results.length * 0.12 }}
                className={`flex items-center justify-between p-3 rounded-lg border font-mono ${
                  recall >= RECALL_THRESHOLD
                    ? 'border-pass/30 bg-pass/10 text-pass'
                    : 'border-fail/30 bg-fail/10 text-fail'
                }`}
              >
                <span className="text-sm">
                  Recall@{VALIDATION_K} = {recall.toFixed(2)}
                </span>
                <span className="text-xs">
                  {recall >= RECALL_THRESHOLD ? '✓ Threshold met — safe to promote' : '✗ Below threshold'}
                </span>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
