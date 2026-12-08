import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";

export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const run = useRef(0);

  const load = useCallback(() => {
    const id = ++run.current;
    setLoading(true);
    fn()
      .then((value) => { if (id === run.current) { setData(value); setError(null); } })
      .catch((e: Error) => { if (id === run.current) setError(e); })
      .finally(() => { if (id === run.current) setLoading(false); });
  }, deps);

  useEffect(load, [load]);

  return { data, error, loading, reload: load, setData };
}
