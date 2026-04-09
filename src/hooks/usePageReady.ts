import { useEffect, useState } from "react";

export function usePageReady(delayMs = 350): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setReady(true), delayMs);
    return () => window.clearTimeout(timeout);
  }, [delayMs]);

  return ready;
}

