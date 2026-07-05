'use client';

import { motion } from 'framer-motion';

interface Props {
  progress: number; // 0-1
  currentDocId: string | null;
  speed: number;
  onSpeedChange: (speed: number) => void;
  visible: boolean;
}

export default function PipelineTrack({
  progress,
  currentDocId,
  speed,
  onSpeedChange,
  visible,
}: Props) {
  if (!visible) return null;

  const pct = Math.round(progress * 100);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="rounded-lg border border-accent/20 bg-accent/5 p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-accent tracking-wider">PIPELINE</span>
          <span className="text-xs text-dim">Embedding corpus → Green</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-dim" htmlFor="speed-slider">Speed</label>
          <input
            id="speed-slider"
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-20 h-1 accent-accent"
          />
          <span className="font-mono text-xs text-dim w-8">{speed.toFixed(1)}×</span>
        </div>
      </div>

      {/* Progress bar with worker chip */}
      <div className="relative h-6 rounded-full bg-chrome/50 overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-accent/20 rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          className="absolute top-0.5 h-5 flex items-center gap-1.5 px-2 rounded-full bg-accent text-ink text-xs font-mono font-semibold"
          animate={{ left: `${Math.min(pct, 92)}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          style={{ minWidth: 'fit-content' }}
        >
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="inline-block"
          >
            ⚙
          </motion.span>
          {pct}%
        </motion.div>
      </div>

      {currentDocId && (
        <motion.p
          key={currentDocId}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mt-2 font-mono text-xs text-dim"
        >
          Embedding <span className="text-accent">{currentDocId}</span> → 384d → Green
        </motion.p>
      )}
    </motion.div>
  );
}
