'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { VectorIndex } from '@/lib/types';

interface Props {
  index: VectorIndex;
  totalExpectedDocs: number;
}

export default function IndexTrack({ index, totalExpectedDocs }: Props) {
  const isBlue = index.label === 'blue';
  const docCount = index.vectors.size;
  const fillRatio = totalExpectedDocs > 0 ? docCount / totalExpectedDocs : 0;

  const borderColor = isBlue ? 'border-idx-blue/30' : 'border-idx-green/30';
  const bgAccent = isBlue ? 'bg-idx-blue-dim/30' : 'bg-idx-green-dim/30';
  const textColor = isBlue ? 'text-idx-blue' : 'text-idx-green';
  const dotColor = isBlue ? 'bg-idx-blue' : 'bg-idx-green';
  const dotColorDim = isBlue ? 'bg-idx-blue/20' : 'bg-idx-green/20';
  const barColor = isBlue ? 'bg-idx-blue/60' : 'bg-idx-green/60';

  // Show a grid of doc slots
  const slots = Array.from({ length: totalExpectedDocs }, (_, i) => i);
  const filledIds = Array.from(index.vectors.keys());

  return (
    <div className={`rounded-lg border ${borderColor} ${bgAccent} p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`font-mono text-sm font-semibold ${textColor} uppercase tracking-wider`}>
            {index.label}
          </span>
          <span className="font-mono text-xs text-dim">
            {index.dim}d
          </span>
          <span className="text-xs text-dim">
            · {docCount}/{totalExpectedDocs} docs
          </span>
        </div>

        <AnimatePresence>
          {index.serving && (
            <motion.div
              layoutId="serving-badge"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/15 border border-accent/40"
            >
              <motion.div
                className="w-2 h-2 rounded-full bg-accent"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
              <span className="text-xs font-mono text-accent">SERVING</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fill bar */}
      <div className="h-1.5 rounded-full bg-chrome/50 mb-3 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${fillRatio * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Doc slot grid */}
      <div className="flex flex-wrap gap-1">
        {slots.map((i) => {
          const isFilled = i < filledIds.length;
          return (
            <motion.div
              key={i}
              className={`w-3 h-3 rounded-sm ${isFilled ? dotColor : dotColorDim}`}
              initial={isFilled ? { scale: 0 } : undefined}
              animate={isFilled ? { scale: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 500, damping: 30, delay: isFilled ? i * 0.02 : 0 }}
              title={isFilled ? filledIds[i] : `slot ${i + 1} (empty)`}
            />
          );
        })}
      </div>
    </div>
  );
}
