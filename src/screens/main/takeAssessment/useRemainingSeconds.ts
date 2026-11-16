"use client";

import { useEffect, useState } from "react";

// Seconds left until `endsAt`, counted down once a second from the clock rather
// than by subtracting ticks, so a throttled background tab never runs slow.
export const useRemainingSeconds = (endsAt: string | null) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  if (!endsAt) return null;

  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - now) / 1000));
};
