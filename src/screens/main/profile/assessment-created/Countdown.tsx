"use client";

import { useEffect, useState } from "react";

import { formatCountdown } from "./format";

// Counts down to a moment, once a second, as "2d:4h:50m:10s".
const Countdown = ({ target }: { target: string }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  return <>{formatCountdown(new Date(target).getTime() - now)}</>;
};

export default Countdown;
