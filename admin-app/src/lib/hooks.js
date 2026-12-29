import { useCallback, useEffect, useRef, useState } from 'react';

export function useVisibility() {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const handleVisibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);
  return visible;
}

export function usePolling(fetcher, interval = 10000, enabled = true) {
  const visible = useVisibility();
  const [data, setData] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastError, setLastError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refresh = useCallback(async () => {
    try {
      const result = await fetcherRef.current();
      setData(result);
      setLastUpdated(new Date());
      setConnected(true);
      setLastError(null);
      return result;
    } catch (error) {
      setConnected(false);
      setLastError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled || !visible) return undefined;
    refresh().catch(() => {});
    const timer = window.setInterval(() => refresh().catch(() => {}), interval);
    return () => window.clearInterval(timer);
  }, [enabled, interval, refresh, visible]);

  return { data, setData, lastUpdated, connected, loading, lastError, refresh };
}

export function useToast(duration = 5000) {
  const [toast, setToast] = useState(null);
  const notify = useCallback(message => {
    setToast({ id: `${Date.now()}-${Math.random()}`, message });
  }, []);
  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(dismiss, duration);
    return () => window.clearTimeout(timer);
  }, [dismiss, duration, toast]);

  return { toast, notify, dismiss };
}
