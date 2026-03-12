"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UsePollingOptions<T> {
  /** URL to fetch */
  url: string;
  /** Polling interval in ms (0 = no polling) */
  intervalMs?: number;
  /** Default value before first fetch */
  defaultValue: T;
  /** Custom fetch function (defaults to fetch -> json) */
  fetcher?: (url: string) => Promise<T>;
  /** Revalidate on window focus */
  revalidateOnFocus?: boolean;
}

interface UsePollingResult<T> {
  data: T;
  error: Error | null;
  isLoading: boolean;
  mutate: () => Promise<void>;
}

const defaultFetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export function usePolling<T>({
  url,
  intervalMs = 0,
  defaultValue,
  fetcher = defaultFetcher,
  revalidateOnFocus = true,
}: UsePollingOptions<T>): UsePollingResult<T> {
  const [data, setData] = useState<T>(defaultValue);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const result = await fetcher(url);
      setData(result);
      setError(null);
    } catch (e) {
      setError(e as Error);
    } finally {
      setIsLoading(false);
    }
  }, [url, fetcher]);

  // Initial fetch
  useEffect(() => {
    setIsLoading(true);
    fetchData();
  }, [fetchData]);

  // Polling
  useEffect(() => {
    if (intervalMs > 0) {
      intervalRef.current = setInterval(fetchData, intervalMs);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [fetchData, intervalMs]);

  // Revalidate on focus
  useEffect(() => {
    if (!revalidateOnFocus) return;
    const handleFocus = () => fetchData();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchData, revalidateOnFocus]);

  return { data, error, isLoading, mutate: fetchData };
}
