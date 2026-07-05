'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VectorIndex, DualWriteEvent } from '@/lib/types';
import { embedAtDim } from '@/lib/embeddings';
import { insertVector } from '@/lib/index';
import { DUAL_WRITE_DOCS } from '@/lib/corpus';

interface Props {
  blue: VectorIndex;
  green: VectorIndex;
  dualWriteCount: number;
  onDualWrite: (event: DualWriteEvent) => void;
  disabled: boolean;
}

export default function DualWriteButton({
  blue,
  green,
  dualWriteCount,
  onDualWrite,
  disabled,
}: Props) {
  const [writing, setWriting] = useState(false);
  const [lastEvent, setLastEvent] = useState<DualWriteEvent | null>(null);

  const hasMore = dualWriteCount < DUAL_WRITE_DOCS.length;

  const handleDualWrite = async () => {
    if (!hasMore || writing) return;

    const doc = DUAL_WRITE_DOCS[dualWriteCount];
    setWriting(true);

    // Embed at both dimensions and insert into both indices
    const [blueVec, greenVec] = await Promise.all([
      embedAtDim(doc.text, blue.dim),
      embedAtDim(doc.text, green.dim),
    ]);

    insertVector(blue, doc.id, blueVec);
    insertVector(green, doc.id, greenVec);

    const event: DualWriteEvent = {
      docId: doc.id,
      text: doc.text,
      timestamp: Date.now(),
    };

    setLastEvent(event);
    onDualWrite(event);
    setWriting(false);
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleDualWrite}
        disabled={disabled || !hasMore || writing}
        className="w-full px-3 py-2 rounded-lg border border-accent/30 bg-accent/10 text-accent text-sm font-mono
          hover:bg-accent/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {writing
          ? 'Writing to both indices…'
          : hasMore
            ? `Simulate new incoming doc (${dualWriteCount}/${DUAL_WRITE_DOCS.length})`
            : 'All dual-write docs used'
        }
      </button>

      <AnimatePresence>
        {lastEvent && (
          <motion.div
            key={lastEvent.docId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-md border border-accent/20 bg-accent/5 p-2"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-accent">DUAL-WRITE</span>
              <span className="font-mono text-xs text-dim">{lastEvent.docId}</span>
            </div>
            <div className="flex gap-2 text-xs">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring' }}
                className="px-1.5 py-0.5 rounded bg-idx-blue/20 text-idx-blue font-mono"
              >
                → Blue ({blue.dim}d)
              </motion.span>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="px-1.5 py-0.5 rounded bg-idx-green/20 text-idx-green font-mono"
              >
                → Green ({green.dim}d)
              </motion.span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
