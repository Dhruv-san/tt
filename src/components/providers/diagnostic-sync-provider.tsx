"use client";

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';

export function DiagnosticSyncProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    const syncDiagnostic = async () => {
      if (status === 'authenticated' && typeof window !== 'undefined') {
        const resultsRaw = localStorage.getItem('diagnostic_results');
        if (resultsRaw) {
          try {
            const results = JSON.parse(resultsRaw);
            // We'll use a new endpoint or the update-profile endpoint if exists
            // For now, let's create a small sync endpoint
            const res = await fetch('/api/user/sync-diagnostic', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(results),
            });

            if (res.ok) {
              localStorage.removeItem('diagnostic_results');
              console.log('Diagnostic results synced to profile.');
            }
          } catch (e) {
            console.error('Failed to sync diagnostic results:', e);
          }
        }
      }
    };

    syncDiagnostic();
  }, [status]);

  return <>{children}</>;
}
