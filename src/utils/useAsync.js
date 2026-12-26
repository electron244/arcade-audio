import { useCallback, useEffect, useState } from "react";

const IDLE = { status: "idle", data: [] };

// Runs `load` whenever `key` changes and ignores answers that arrive too late.
// Pass a falsy key to do nothing.
export function useAsync(key, load) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ ...IDLE, key: null });
  const id = key ? `${key}#${attempt}` : null;

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    load().then(
      (data) => !cancelled && setResult({ key: id, status: "done", data }),
      () => !cancelled && setResult({ key: id, status: "error", data: [] })
    );
    return () => {
      cancelled = true;
    };
    // `load` is described fully by `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  if (!id) return { ...IDLE, retry };
  if (result.key !== id) return { status: "loading", data: [], retry };
  return { status: result.status, data: result.data, retry };
}
