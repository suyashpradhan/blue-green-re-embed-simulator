'use client';

import { motion } from 'framer-motion';
import { Phase, PHASE_LABELS } from '@/lib/types';

interface Props {
  currentPhase: Phase;
  maxReachedPhase: Phase;
  onPhaseClick: (p: Phase) => void;
}

const ALL_PHASES: Phase[] = [0, 1, 2, 3, 4, 5, 6];

export default function TimelineScrubber({ currentPhase, maxReachedPhase, onPhaseClick }: Props) {
  return (
    <div className="sticky bottom-0 z-30 border-t border-chrome bg-ink/95 backdrop-blur-sm px-4 py-3">
      <div className="max-w-5xl mx-auto">
        {/* Phase step indicators */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1">
          {ALL_PHASES.map((p) => {
            const isCurrent = p === currentPhase;
            const isReached = p <= maxReachedPhase;
            const isClickable = isReached || p === maxReachedPhase + 1;

            return (
              <button
                key={p}
                onClick={() => isClickable ? onPhaseClick(p) : undefined}
                disabled={!isClickable}
                className={`relative flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors
                  ${isCurrent
                    ? 'bg-accent/15 text-accent border border-accent/40'
                    : isReached
                      ? 'bg-chrome/60 text-soft border border-chrome hover:bg-steel/60'
                      : 'bg-ink text-dim/40 border border-chrome/30 cursor-not-allowed'
                  }`}
              >
                {isCurrent && (
                  <motion.div
                    layoutId="phase-indicator"
                    className="absolute inset-0 rounded-md border border-accent/40 bg-accent/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{p}</span>
                <span className="relative z-10 hidden sm:inline">{PHASE_LABELS[p]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
