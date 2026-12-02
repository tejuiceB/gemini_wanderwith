"use client";

import { useCallback, useEffect, useState } from "react";
import { getOperationsState, type OperationsState } from "@/lib/operations-demo";

export function useOperationsState() {
  const [state, setState] = useState<OperationsState | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    try {
      setState(getOperationsState());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The local operations workspace could not be loaded.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  return { state, error, refresh };
}
