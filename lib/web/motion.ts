"use client";

import { useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** What the visitor chose on the page. Until then, their device setting decides. */
let choice: "moving" | "still" | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  const query = window.matchMedia(REDUCED);
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

const isStill = () => (choice ? choice === "still" : window.matchMedia(REDUCED).matches);

export function useMotion() {
  const still = useSyncExternalStore(subscribe, isStill, () => false);
  const toggle = () => {
    choice = still ? "moving" : "still";
    listeners.forEach((listener) => listener());
  };
  return { still, toggle };
}
