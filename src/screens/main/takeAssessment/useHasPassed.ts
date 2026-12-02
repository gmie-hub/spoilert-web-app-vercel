"use client";

import { useEffect, useState } from "react";

// The longest a browser timeout can wait (about 24.8 days). A later moment is
// waited for in steps of it; any longer, and the timeout would fire at once.
const LONGEST_WAIT = 2_147_483_647;

/**
 * Whether the moment `at` (ISO) has passed. It turns true by itself when it
 * does, from one timeout rather than a tick every second; false when there's
 * no date.
 */
export const useHasPassed = (at: string | null) => {
  const [now, setNow] = useState(() => Date.now());

  const target = at ? new Date(at).getTime() : Number.NaN;
  const hasPassed = !Number.isNaN(target) && target <= now;

  useEffect(() => {
    if (Number.isNaN(target) || hasPassed) return;

    // A timeout in a background tab still fires about on time. A date that
    // has already gone by (it was fetched after this mounted) is caught at
    // once.
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(Math.max(0, target - Date.now()) + 50, LONGEST_WAIT),
    );

    return () => window.clearTimeout(timer);
  }, [target, hasPassed, now]);

  return hasPassed;
};
