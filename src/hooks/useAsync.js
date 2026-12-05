import { useCallback, useEffect, useState } from 'react';

export function useAsync(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err.message || 'Unable to load data');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    window.addEventListener('wowfood-catalog-retry', reload);
    return () => window.removeEventListener('wowfood-catalog-retry', reload);
  }, [reload]);

  return { data, setData, loading, error, reload };
}
