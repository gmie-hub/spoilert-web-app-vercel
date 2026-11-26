"use client";

import { useEffect, useState } from "react";

// Seconds left until `endsAt`, counted down once a second from the clock rather
// than by subtracting ticks, so a throttled background tab never runs slow. It
// only ticks while there is time left; null when there is no date.
export const useRemainingSeconds = (endsAt: string | null) => {
  const [now, setNow] = useState(() => Date.now());

  const target = endsAt ? new Date(endsAt).getTime() : Number.NaN;
  const remaining = Number.isNaN(target)
    ? null
    : Math.max(0, Math.ceil((target - now) / 1000));
  const isCounting = remaining !== null && remaining > 0;

  useEffect(() => {
    if (!isCounting) return;

    // The date can arrive after the page mounted (it is fetched), so catch the
    // clock up at once rather than a second late and a few seconds out.
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    // A tab in the background has its repeating timers slowed to as little as
    // once a minute, but a single timeout still fires about on time, so the end
    // itself is never missed by much. (A timeout can't wait longer than ~24
    // days; a far-off date is caught by the ticks.)
    const end = window.setTimeout(
      tick,
      Math.min(Math.max(0, target - Date.now()) + 50, 2_147_483_647),
    );

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(end);
    };
  }, [isCounting, target]);

  return remaining;
};
