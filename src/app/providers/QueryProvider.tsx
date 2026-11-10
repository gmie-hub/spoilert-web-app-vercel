"use client";

import React from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { useLoginModalStore } from "@spt/store/loginModalStore";

function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(
    new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          retry: false,
        },
      },
    })
  );

  // After someone logs in through the login modal, whatever failed with
  // "please login" (and anything cached under the old login) is stale. Layouts
  // nest their own QueryProvider, so each client refreshes itself. The ref
  // starts at the count on mount, so a provider that mounts later (e.g. on a
  // route-group change) doesn't refetch for a login that already happened.
  const loginCount = useLoginModalStore((state) => state.loginCount);
  const handledLoginCount = React.useRef(loginCount);
  React.useEffect(() => {
    if (handledLoginCount.current === loginCount) return;
    handledLoginCount.current = loginCount;
    client.invalidateQueries();
  }, [loginCount, client]);

  return (
    <QueryClientProvider client={client}>
      {children}
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  );
}

export default QueryProvider;
