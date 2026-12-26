import { useEffect, useMemo, useRef, useState } from 'react';
import { tokenizeCode, type CodeLine } from '../lib/highlighter';

interface HighlightResult {
  id: number;
  lines: CodeLine[] | null;
}

export function useHighlightedCode(code: string, visible: boolean) {
  const worker = useRef<Worker | null>(null);
  const request = useRef(0);
  const [result, setResult] = useState<{ code: string; lines: CodeLine[] } | null>(null);
  const plain = useMemo(() => tokenizeCode(null, code), [code]);

  useEffect(() => () => {
    worker.current?.terminate();
    worker.current = null;
  }, []);

  useEffect(() => {
    if (!visible || result?.code === code || typeof Worker === 'undefined') return;
    try {
      worker.current ??= new Worker(new URL('../lib/highlight.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch {
      return;
    }
    const instance = worker.current;
    const id = ++request.current;
    instance.onmessage = ({ data }: MessageEvent<HighlightResult>) => {
      if (id === data.id && data.lines) setResult({ code, lines: data.lines });
    };
    instance.onerror = () => {
      instance.terminate();
      worker.current = null;
    };
    instance.postMessage({ id, code });
    return () => { instance.onmessage = null; };
  }, [visible, code, result]);

  return result?.code === code ? result.lines : plain;
}
