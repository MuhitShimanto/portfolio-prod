"use client";

import { createContext, useContext, useState } from "react";

interface IntroContextValue {
  introReady: boolean;
  setIntroReady: (ready: boolean) => void;
}

const IntroContext = createContext<IntroContextValue>({
  introReady: true,
  setIntroReady: () => {},
});

export function IntroProvider({
  preloaderEnabled,
  children,
}: {
  preloaderEnabled: boolean;
  children: React.ReactNode;
}) {
  // Start false only if preloader is enabled; Preloader will immediately set true if skipped/already seen.
  const [introReady, setIntroReady] = useState(!preloaderEnabled);

  return (
    <IntroContext.Provider value={{ introReady, setIntroReady }}>
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
