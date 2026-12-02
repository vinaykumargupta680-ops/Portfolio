import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { site } from "../config/site.js";

const MotionContext = createContext({
  motionEnabled: true,
  prefersReducedMotion: false,
  toggleMotion: () => {},
});

function getInitialReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function MotionProvider({ children }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    getInitialReducedMotion
  );
  const [userPreference, setUserPreference] = useState(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = window.localStorage.getItem(site.storageKeys.motion);
      if (saved === "true") return true;
      if (saved === "false") return false;
    } catch {
      // Ignore storage access errors in restricted browsers
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setPrefersReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const motionEnabled =
    userPreference !== null ? userPreference : !prefersReducedMotion;

  const toggleMotion = () => {
    const next = !motionEnabled;
    setUserPreference(next);
    try {
      window.localStorage.setItem(site.storageKeys.motion, String(next));
    } catch {
      // Ignore storage write failures
    }
  };

  const value = useMemo(
    () => ({
      motionEnabled,
      prefersReducedMotion,
      toggleMotion,
    }),
    [motionEnabled, prefersReducedMotion]
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}

export function useMotionPreference() {
  return useContext(MotionContext);
}
