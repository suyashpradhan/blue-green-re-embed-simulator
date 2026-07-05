'use client';

import { motion } from 'framer-motion';

interface SwapProps {
  canPromote: boolean;
  onPromote: () => void;
}

export function SwapButton({ canPromote, onPromote }: SwapProps) {
  return (
    <motion.button
      onClick={onPromote}
      disabled={!canPromote}
      whileHover={canPromote ? { scale: 1.02 } : undefined}
      whileTap={canPromote ? { scale: 0.98 } : undefined}
      className={`w-full px-4 py-2.5 rounded-lg font-mono text-sm transition-colors
        ${canPromote
          ? 'bg-idx-green/20 border border-idx-green/40 text-idx-green hover:bg-idx-green/30 cursor-pointer'
          : 'bg-chrome/30 border border-chrome/50 text-dim cursor-not-allowed'
        }`}
    >
      {canPromote ? '▶ Promote Green to Serving' : '▶ Promote (validation required)'}
    </motion.button>
  );
}

interface RollbackProps {
  canRollback: boolean;
  onRollback: () => void;
}

export function RollbackButton({ canRollback, onRollback }: RollbackProps) {
  if (!canRollback) return null;

  return (
    <motion.button
      onClick={onRollback}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="w-full px-4 py-2 rounded-lg bg-fail/10 border border-fail/30 text-fail font-mono text-sm
        hover:bg-fail/20 transition-colors"
    >
      ◁ Rollback to Blue
    </motion.button>
  );
}
