"use client";

import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { getWhiteLabelData } from "@/lib/actions/white-label-actions";

interface WhiteLabelData {
  displayName: string;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
}

const WhiteLabelContext = createContext<WhiteLabelData | null>(null);

export function WhiteLabelProvider({
  children,
  subdomain
}: {
  children: ReactNode;
  subdomain: string | null;
}) {
  const [data, setData] = useState<WhiteLabelData | null>(null);

  useEffect(() => {
    if (subdomain) {
      getWhiteLabelData(subdomain).then(setData);
    }
  }, [subdomain]);

  useEffect(() => {
    if (data) {
      document.documentElement.style.setProperty("--primary", data.primaryColor);
      // You could add more CSS variable injections here
    }
  }, [data]);

  return (
    <WhiteLabelContext.Provider value={data}>
      {children}
    </WhiteLabelContext.Provider>
  );
}

export const useWhiteLabel = () => useContext(WhiteLabelContext);
