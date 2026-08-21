import { useEffect, useState } from "react";

/** True only after the client has hydrated, so SSR and client markup match. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
