'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Phase, PHASE_LABELS, PHASE_DETAILS } from '@/lib/types';

const PHASE_ICONS: Record<Phase, string> = {
  0: '◇',
  1: '⚙',
  2: '⇉',
  3: '✓',
  4: '★',
  5: '▶',
  6: '◁',
};

export default function ExplainerPanel({ phase }: { phase: Phase }) {
  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg border border-chrome bg-slate/60 p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-accent font-mono text-lg">{PHASE_ICONS[phase]}</span>
            <span className="font-mono text-sm text-accent">
              Phase {phase}: {PHASE_LABELS[phase]}
            </span>
          </div>
          <p className="text-sm text-soft leading-relaxed">{PHASE_DETAILS[phase]}</p>
        </motion.div>
      </AnimatePresence>

      <div className="rounded-lg border border-chrome/50 bg-ink/50 p-3">
        <p className="text-xs text-dim leading-relaxed">
          <span className="text-soft font-mono">Note:</span> The &ldquo;model change&rdquo;
          here is simulated by using different Matryoshka slice sizes (256 vs 384 dims) of the
          same MiniLM output — this is enough to make Blue and Green vectors non-comparable,
          which is the whole point. In production, the two indices would use genuinely different
          embedding models.
        </p>
      </div>
    </div>
  );
}
