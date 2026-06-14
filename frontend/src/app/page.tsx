'use client';

import { useCallback, useRef, useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useToasts, ToastStack } from '@/components/Toast';
import { CustomCursor } from '@/components/CustomCursor';
import { SplitHeader } from '@/components/SplitHeader';
import { GlitchHero } from '@/components/GlitchHero';
import { HowItWorks } from '@/components/HowItWorks';
import { RiddleCard } from '@/components/RiddleCard';
import { RiddleSkeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { StatFooter } from '@/components/StatFooter';
import { PoseModal } from '@/components/PoseModal';

export default function Page() {
  const wallet = useWallet();
  const { riddles, stats, loading, error, diagnostic, refresh, setBusy } = useContractData();
  const toasts = useToasts();
  const [poseOpen, setPoseOpen] = useState(false);

  const riddlesAnchor = useRef<HTMLDivElement>(null);

  const totalRiddles = stats?.riddles ?? riddles.length;
  const solved = stats?.solved ?? riddles.filter((r) => r.status === 'SOLVED').length;
  const open = Math.max(0, totalRiddles - solved);

  const scrollToRiddles = useCallback(() => {
    riddlesAnchor.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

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
        <GlitchHero open={open} cracked={solved} loading={loading} onPrimary={scrollToRiddles} />

        <HowItWorks />

        <section id="riddles" className="border-t border-[color:var(--line)] py-20 sm:py-28">
          <div className="shell" ref={riddlesAnchor}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">the riddles</p>
                <h2 className="font-display mt-3 text-[clamp(1.9rem,5vw,3.2rem)] leading-tight">
                  redacted dossiers
                </h2>
                <p className="mt-3 max-w-xl text-sm text-muted">
                  Each clue is public. Each answer is a redaction bar until a true HIT reads it.
                  Heat the gauge, watch the rulings land.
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
      </main>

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
