'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Phase,
  ValidationResult,
  DualWriteEvent,
  BLUE_DIM,
  GREEN_DIM,
} from '@/lib/types';
import { CORPUS } from '@/lib/corpus';
import { embedAtDim } from '@/lib/embeddings';
import { createBlueIndex, createGreenIndex, insertVector, promoteGreen, rollbackToBlue } from '@/lib/index';
import IndexTrack from './IndexTrack';
import PipelineTrack from './PipelineTrack';
import QueryBar from './QueryBar';
import GoldenQueryValidator from './GoldenQueryValidator';
import DualWriteButton from './DualWriteButton';
import { SwapButton, RollbackButton } from './SwapButtons';
import ExplainerPanel from './ExplainerPanel';
import TimelineScrubber from './TimelineScrubber';

/**
 * We use refs for the mutable VectorIndex objects (which hold Maps that get
 * mutated by insertVector) and a version counter in state to trigger
 * re-renders. This avoids the closure-captures-stale-state bug that happens
 * when an async loop holds a reference to the initial state object.
 */
export default function ReindexStudio() {
  // ── Model loading state ──
  const [modelReady, setModelReady] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Loading embedding model…');

  // ── Index refs (mutable) + version counter (triggers re-renders) ──
  const blueRef = useRef(createBlueIndex());
  const greenRef = useRef(createGreenIndex());
  const [indexVersion, setIndexVersion] = useState(0);
  const bumpVersion = useCallback(() => setIndexVersion((v) => v + 1), []);

  // ── Phase state ──
  const [phase, setPhase] = useState<Phase>(0);
  const [maxReachedPhase, setMaxReachedPhase] = useState<Phase>(0);

  // ── Pipeline state ──
  const [pipelineProgress, setPipelineProgress] = useState(0);
  const [currentPipelineDoc, setCurrentPipelineDoc] = useState<string | null>(null);
  const [pipelineSpeed, setPipelineSpeed] = useState(1);
  const pipelineRunning = useRef(false);
  const pipelineSpeedRef = useRef(1);

  // ── Dual-write state ──
  const [dualWriteCount, setDualWriteCount] = useState(0);

  // ── Validation state ──
  const [canPromote, setCanPromote] = useState(false);

  // ── Loading progress (for init bar) ──
  const [initProgress, setInitProgress] = useState(0);

  // Keep speed ref in sync
  useEffect(() => {
    pipelineSpeedRef.current = pipelineSpeed;
  }, [pipelineSpeed]);

  // ── Initialize: load model + populate Blue index ──
  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoadingStatus('Downloading model (~30 MB, cached after first load)…');
      const blue = blueRef.current;

      for (let i = 0; i < CORPUS.length; i++) {
        if (cancelled) return;
        const doc = CORPUS[i];
        setLoadingStatus(`Embedding doc ${i + 1}/${CORPUS.length} for Blue index…`);

        const vec = await embedAtDim(doc.text, BLUE_DIM);
        insertVector(blue, doc.id, vec);
        setInitProgress((i + 1) / CORPUS.length);
        bumpVersion();
      }

      if (cancelled) return;
      blue.isBuildComplete = true;
      bumpVersion();
      setModelReady(true);
      setLoadingStatus('');
    }

    init();
    return () => { cancelled = true; };
  }, [bumpVersion]);

  // ── Advance max reached phase ──
  useEffect(() => {
    if (phase > maxReachedPhase) {
      setMaxReachedPhase(phase);
    }
  }, [phase, maxReachedPhase]);

  // ── Pipeline: embed corpus docs into Green one at a time ──
  const startPipeline = useCallback(async () => {
    if (pipelineRunning.current) return;
    pipelineRunning.current = true;

    setPhase(1);
    setPipelineProgress(0);

    const green = greenRef.current;

    for (let i = 0; i < CORPUS.length; i++) {
      if (!pipelineRunning.current) break;
      const doc = CORPUS[i];
      setCurrentPipelineDoc(doc.id);

      const vec = await embedAtDim(doc.text, GREEN_DIM);
      insertVector(green, doc.id, vec);
      bumpVersion();
      setPipelineProgress((i + 1) / CORPUS.length);

      // Configurable delay so the animation is watchable
      const delay = Math.max(100, 500 / pipelineSpeedRef.current);
      await new Promise((r) => setTimeout(r, delay));

      // After ~60% of docs, auto-advance to phase 2 to hint at dual-write
      if (i === Math.floor(CORPUS.length * 0.6)) {
        setPhase((prev) => (prev < 2 ? 2 : prev) as Phase);
      }
    }

    pipelineRunning.current = false;
    green.isBuildComplete = true;
    setCurrentPipelineDoc(null);
    setPipelineProgress(1);
    bumpVersion();

    setPhase(3);
  }, [bumpVersion]);

  // ── Handle dual-write ──
  const handleDualWrite = useCallback((_event: DualWriteEvent) => {
    setDualWriteCount((c) => c + 1);
    bumpVersion();
  }, [bumpVersion]);

  // ── Handle validation complete ──
  const handleValidationComplete = useCallback(
    (passed: boolean, _results: ValidationResult[], _recall: number) => {
      if (passed) {
        setCanPromote(true);
        setPhase(4);
      }
    },
    []
  );

  // ── Promote Green ──
  const handlePromote = useCallback(() => {
    promoteGreen(blueRef.current, greenRef.current);
    bumpVersion();
    setPhase(5);
    setCanPromote(false);
  }, [bumpVersion]);

  // ── Rollback to Blue ──
  const handleRollback = useCallback(() => {
    rollbackToBlue(blueRef.current, greenRef.current);
    bumpVersion();
    setPhase(6);
  }, [bumpVersion]);

  // ── Phase click handler ──
  const handlePhaseClick = useCallback(
    (p: Phase) => {
      if (p === 1 && phase === 0 && modelReady) {
        startPipeline();
      } else if (p <= maxReachedPhase) {
        setPhase(p);
      }
    },
    [phase, maxReachedPhase, modelReady, startPipeline]
  );

  // Snapshot refs for rendering (indexVersion dependency ensures freshness)
  const blue = blueRef.current;
  const green = greenRef.current;
  void indexVersion; // used implicitly — the version bump triggers the re-render that reads refs

  const totalExpectedDocs = CORPUS.length + dualWriteCount;
  const showPipeline = phase >= 1 && phase <= 2 && !green.isBuildComplete;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 pb-20">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-xl sm:text-2xl font-mono font-bold text-bright tracking-tight">
            Blue-Green Re-Embed Simulator
          </h1>
          <p className="text-sm text-dim mt-1">
            Zero-downtime re-embedding with real {BLUE_DIM}d → {GREEN_DIM}d vector indices,
            dual-write, validation, and atomic promotion.
          </p>
        </header>

        {/* Model loading state */}
        <AnimatePresence>
          {!modelReady && (
            <div className="mb-6 p-4 rounded-lg border border-accent/20 bg-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <span className="text-sm font-mono text-accent">{loadingStatus}</span>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-chrome/50 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent/50 transition-all duration-500"
                  style={{ width: `${initProgress * 100}%` }}
                />
              </div>
            </div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          {/* Main content */}
          <div className="space-y-4">
            {/* Query bar */}
            <QueryBar blue={blue} green={green} modelReady={modelReady} />

            {/* Blue index track */}
            <IndexTrack index={blue} totalExpectedDocs={totalExpectedDocs} />

            {/* Pipeline track (visible during build phases) */}
            <AnimatePresence>
              {showPipeline && (
                <PipelineTrack
                  progress={pipelineProgress}
                  currentDocId={currentPipelineDoc}
                  speed={pipelineSpeed}
                  onSpeedChange={setPipelineSpeed}
                  visible={true}
                />
              )}
            </AnimatePresence>

            {/* Green index track */}
            <IndexTrack index={green} totalExpectedDocs={totalExpectedDocs} />

            {/* Action buttons row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Start build */}
              {phase === 0 && modelReady && (
                <button
                  onClick={startPipeline}
                  className="px-4 py-2.5 rounded-lg bg-idx-green/15 border border-idx-green/30 text-idx-green
                    text-sm font-mono hover:bg-idx-green/25 transition-colors"
                >
                  ⚙ Start Re-Embed Pipeline
                </button>
              )}

              {/* Dual-write button (available during build + after) */}
              {phase >= 1 && phase <= 3 && (
                <DualWriteButton
                  blue={blue}
                  green={green}
                  dualWriteCount={dualWriteCount}
                  onDualWrite={handleDualWrite}
                  disabled={!modelReady}
                />
              )}

              {/* Promote / Rollback */}
              {phase >= 3 && phase <= 4 && (
                <SwapButton canPromote={canPromote} onPromote={handlePromote} />
              )}
              {phase === 5 && (
                <RollbackButton canRollback={true} onRollback={handleRollback} />
              )}
            </div>

            {/* Golden query validation (available once build is complete) */}
            {phase >= 3 && phase <= 4 && (
              <GoldenQueryValidator
                green={green}
                onValidationComplete={handleValidationComplete}
                disabled={!green.isBuildComplete}
              />
            )}
          </div>

          {/* Sidebar: Explainer panel */}
          <aside className="lg:sticky lg:top-4 lg:self-start">
            <ExplainerPanel phase={phase} />
          </aside>
        </div>
      </div>

      {/* Sticky timeline at bottom */}
      <TimelineScrubber
        currentPhase={phase}
        maxReachedPhase={maxReachedPhase}
        onPhaseClick={handlePhaseClick}
      />
    </div>
  );
}
