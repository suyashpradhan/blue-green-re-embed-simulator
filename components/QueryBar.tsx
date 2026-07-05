'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QueryResult, VectorIndex } from '@/lib/types';
import { embedAtDim } from '@/lib/embeddings';
import { searchIndex, getServingIndex } from '@/lib/index';
import { CORPUS, DUAL_WRITE_DOCS } from '@/lib/corpus';

interface Props {
  blue: VectorIndex;
  green: VectorIndex;
  modelReady: boolean;
}

// Lookup table for doc text by id
const ALL_DOCS = [...CORPUS, ...DUAL_WRITE_DOCS];
function getDocText(docId: string): string {
  return ALL_DOCS.find((d) => d.id === docId)?.text ?? '(unknown)';
}

export default function QueryBar({ blue, green, modelReady }: Props) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);

  const handleSearch = useCallback(async () => {
    const q = query.trim();
    if (!q || !modelReady) return;

    setSearching(true);
    try {
      const serving = getServingIndex(blue, green);
      const queryVec = await embedAtDim(q, serving.dim);
      const topK = searchIndex(serving, queryVec, 5);

      setResult({
        query: q,
        servedBy: serving.label,
        dim: serving.dim,
        results: topK.map((r) => ({
          ...r,
          text: getDocText(r.docId),
        })),
      });
    } finally {
      setSearching(false);
    }
  }, [query, blue, green, modelReady]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={modelReady ? 'Type a query to search the serving index…' : 'Loading embedding model…'}
          disabled={!modelReady}
          className="flex-1 px-3 py-2 rounded-lg bg-chrome/60 border border-chrome text-bright text-sm font-mono
            placeholder:text-dim focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30
            disabled:opacity-50"
        />
        <button
          onClick={handleSearch}
          disabled={!modelReady || !query.trim() || searching}
          className="px-4 py-2 rounded-lg bg-accent/15 border border-accent/30 text-accent text-sm font-mono
            hover:bg-accent/25 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {searching ? '…' : 'Search'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.query + result.servedBy}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-lg border border-chrome bg-slate/40 p-3"
          >
            <p className="text-xs font-mono text-dim mb-2">
              Served by{' '}
              <span className={result.servedBy === 'blue' ? 'text-idx-blue' : 'text-idx-green'}>
                {result.servedBy.toUpperCase()} ({result.dim}d)
              </span>
            </p>
            <div className="space-y-1.5">
              {result.results.map((r, i) => (
                <div key={r.docId} className="flex items-start gap-2 text-xs">
                  <span className="font-mono text-dim w-4 text-right flex-shrink-0">{i + 1}.</span>
                  <span className="font-mono text-accent/70 w-12 flex-shrink-0">{r.docId}</span>
                  <span className="text-soft flex-1 line-clamp-1">{r.text}</span>
                  <span className="font-mono text-dim flex-shrink-0">{r.score.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
