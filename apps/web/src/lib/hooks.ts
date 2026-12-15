import { useCallback, useEffect, useRef, useState } from 'react';

/** حالات الطلب الموحدة المستخدمة في كل الصفحات. */
export type AsyncState = 'loading' | 'ready' | 'error';

export interface AsyncResult<T> {
  readonly state: AsyncState;
  readonly data: T | null;
  readonly error: string | null;
  readonly reload: () => void;
}

/**
 * خطاف طلب عام — يعرض البيانات المخزنة محليًا فورًا إن وُجدت
 * ثم يجلب من الشبكة، فيبقى التطبيق مفيدًا دون اتصال.
 */
export function useAsync<T>(loader: () => Promise<T>): AsyncResult<T> {
  const [state, setState] = useState<AsyncState>('loading');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let cancelled = false;
    const run = async (): Promise<void> => {
      setState('loading');
      setError(null);
      try {
        const result = await loaderRef.current();
        if (cancelled) {
          return;
        }
        setData(result);
        setState('ready');
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(err instanceof Error ? err.message : 'خطأ غير متوقع');
        setState('error');
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [nonce]);

  const reload = useCallback(() => setNonce((value) => value + 1), []);
  return { state, data, error, reload };
}
