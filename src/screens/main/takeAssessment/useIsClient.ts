"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False while the page is rendered on the server and during hydration, true
// once it is running in the browser. The attempt lives in this tab's storage,
// which the server can't see, so the pages that depend on it wait for this.
export const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
