"use client";

import { createContext, useContext, ReactNode } from "react";

interface WhiteLabelConfig {
  primaryColor: string;
  secondaryColor: string;
  displayName: string;
  logoUrl?: string;
}

const WhiteLabelContext = createContext<WhiteLabelConfig | null>(null);

export function WhiteLabelProvider({
  children,
  config
}: {
  children: ReactNode;
  config: WhiteLabelConfig | null;
}) {
  if (!config) return <>{children}</>;

  return (
    <WhiteLabelContext.Provider value={config}>
      <style jsx global>{`
        :root {
          --primary: ${config.primaryColor};
          --primary-foreground: 210 40% 98%;
          /* Add more mapping as needed */
        }
      `}</style>
      {children}
    </WhiteLabelContext.Provider>
  );
}

export const useWhiteLabel = () => useContext(WhiteLabelContext);
