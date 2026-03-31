"use client";

import { useSession } from "next-auth/react";
import { useEffect, ReactNode } from "react";

export function DiagnosticSyncProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    async function syncDiagnostic() {
      if (status === "authenticated" && session?.user) {
        try {
          const resultsRaw = localStorage.getItem('diagnostic_results');
          if (resultsRaw) {
            let results;
            try {
              results = JSON.parse(resultsRaw);
            } catch (e) {
              console.error("Failed to parse diagnostic results from localStorage");
              localStorage.removeItem('diagnostic_results');
              return;
            }

            const response = await fetch('/api/user/sync-diagnostic', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ diagnosticResults: results })
            });

            if (response.ok) {
              localStorage.removeItem('diagnostic_results');
              console.log("Diagnostic results synced successfully");
            }
          }
        } catch (error) {
          console.error("Error during diagnostic sync:", error);
        }
      }
    }

    syncDiagnostic();
  }, [session, status]);

  return <>{children}</>;
}
