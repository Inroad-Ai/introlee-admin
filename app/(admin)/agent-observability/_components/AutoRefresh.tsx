"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

/** Reads the page again every few seconds while it is on screen. Render it
 * only while something is still running. */
export function AutoRefresh({ seconds = 4 }: { seconds?: number }) {
  const router = useRouter();
  const [reading, startReading] = useTransition();
  useEffect(() => {
    // Asking again before the answer arrives would drop that answer, for ever on a slow line.
    if (reading) return;
    const refresh = () => {
      if (!document.hidden) startReading(() => router.refresh());
    };
    const timer = setInterval(refresh, seconds * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, seconds, reading]);
  return null;
}
