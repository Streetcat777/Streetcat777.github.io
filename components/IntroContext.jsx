"use client";

import { createContext, useContext, useMemo, useState } from "react";

const IntroContext = createContext({
  introActive: false,
  introDone: false,
  setIntroActive: () => {},
  setIntroDone: () => {},
});

/**
 * Coordinates visibility of the target Header logo during the shared-element glide,
 * triggers Hero text reveal + Lenis smooth scrolling cleanly after hand-off finishes.
 */
export function IntroProvider({ children, defaultDone = false }) {
  const [introActive, setIntroActive] = useState(false);
  const [introDone, setIntroDone] = useState(defaultDone);

  const value = useMemo(
    () => ({ introActive, introDone, setIntroActive, setIntroDone }),
    [introActive, introDone]
  );

  return (
    <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
