'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useToasts, ToastStack } from '@/components/Toast';
import { CustomCursor } from '@/components/CustomCursor';
import { SplitHeader } from '@/components/SplitHeader';
import { FeaturedCase } from '@/components/FeaturedCase';
import { TransmissionExplainer } from '@/components/TransmissionExplainer';
import { CrackedHonorRoll } from '@/components/CrackedHonorRoll';
import { RiddleCard } from '@/components/RiddleCard';
import { RiddleSkeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { StatFooter } from '@/components/StatFooter';
import { PoseModal } from '@/components/PoseModal';
import type { Riddle } from '@/lib/contract';

export default function Page() {
  const wallet = useWallet();
  const { riddles, stats, loading, error, diagnostic, refresh, setBusy } = useContractData();
  const toasts = useToasts();
  const [poseOpen, setPoseOpen] = useState(false);
  const archiveAnchor = useRef<HTMLDivElement>(null);

  const totalRiddles = stats?.riddles ?? riddles.length;
  const solved = stats?.solved ?? riddles.filter((r) => r.status === 'SOLVED').length;
  const open = Math.max(0, totalRiddles - solved);

  // The featured case is the hottest still-open cipher; ties and a cold floor
  // fall back to the newest open riddle (highest id).
  const featured = useMemo<Riddle | null>(() => {
    const openRiddles = riddles.filter((r) => r.status !== 'SOLVED');
    if (openRiddles.length === 0) return null;
    const idNum = (r: Riddle) => {
      const n = Number(r.id);
      return Number.isFinite(n) ? n : 0;
    };
    return [...openRiddles].sort((a, b) => b.hottest - a.hottest || idNum(b) - idNum(a))[0];
  }, [riddles]);

  const openPose = useCallback(() => {
    if (!wallet.address) {
      wallet.connect();
      return;
    }
    setPoseOpen(true);
  }, [wallet]);

  // a single refresh after a confirmed write
  const afterWrite = useCallback(() => {
    refresh();
  }, [refresh]);

  return (
    <>
      <CustomCursor />
      <SplitHeader wallet={wallet} onPose={openPose} />

      <main id="main">
        {/* 1. featured case file + decryption console, live data leads */}
        <FeaturedCase
          riddle={featured}
          open={open}
          cracked={solved}
          loading={loading}
          wallet={wallet}
          toasts={toasts}
          setBusy={setBusy}
          onConnect={wallet.connect}
          onConfirmed={afterWrite}
          onPose={openPose}
          canPose={!!wallet.address}
        />

        {/* 2. explainer placed high, as a terminal transmission */}
        <TransmissionExplainer />

        {/* 3. the archive: the full riddles board */}
        <section id="riddles" className="border-t border-[color:var(--line)] py-20 sm:py-28">
          <div className="shell" ref={archiveAnchor}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">the archive</p>
                <h2 className="font-display mt-3 text-[clamp(1.9rem,5vw,3.2rem)] leading-tight">
                  every sealed dossier
                </h2>
                <p className="mt-3 max-w-xl text-sm text-muted">
                  The full ledger of ciphers, open and cracked. Each clue is public, each answer a
                  redaction bar until a true HIT reads it.
                </p>
              </div>
              <button type="button" onClick={openPose} className="btn btn-primary" data-cursor="hot">
                Pose a riddle
              </button>
            </div>

            <div className="mt-12">
              {error ? (
                <ErrorState message={error} diagnostic={diagnostic} onRetry={refresh} />
              ) : loading ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <RiddleSkeleton />
                  <RiddleSkeleton />
                  <RiddleSkeleton />
                </div>
              ) : riddles.length === 0 ? (
                <EmptyState onPose={openPose} canPose={!!wallet.address} />
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {riddles.map((r) => (
                    <RiddleCard
                      key={r.id}
                      riddle={r}
                      wallet={wallet}
                      toasts={toasts}
                      setBusy={setBusy}
                      onConnect={wallet.connect}
                      onConfirmed={afterWrite}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. cracked honor roll: decrypted records strip */}
        <CrackedHonorRoll riddles={riddles} />
      </main>

      {/* 5. stat-centric footer: CRACKED vs SEALED */}
      <StatFooter riddles={totalRiddles} solved={solved} />

      <PoseModal
        open={poseOpen}
        wallet={wallet}
        toasts={toasts}
        setBusy={setBusy}
        onClose={() => setPoseOpen(false)}
        onConnect={wallet.connect}
        onConfirmed={afterWrite}
      />

      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </>
  );
}
