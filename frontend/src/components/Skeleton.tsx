'use client';

import { useEffect, useState } from 'react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <span className={`skeleton block ${className ?? ''}`} aria-hidden="true" />;
}

// A dossier-shaped placeholder used while riddles load.
export function RiddleSkeleton() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="panel p-5" aria-busy="true" aria-label="Loading riddle">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="mt-4 h-5 w-3/4" />
      <Skeleton className="mt-2 h-5 w-1/2" />
      <Skeleton className="mt-5 h-8 w-full" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-20" />
      </div>
      {slow && (
        <p className="mt-4 font-mono text-xs text-faint">
          Still prying the vault open. Bradbury reads can lag under load.
        </p>
      )}
    </div>
  );
}
