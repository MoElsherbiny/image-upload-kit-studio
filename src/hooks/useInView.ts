import { useCallback, useState } from 'react';

/** Attach even when a Suspense boundary hydrates after the parent effects run. */
export function useInView(once = false) {
  const [visible, setVisible] = useState(false);
  const observe = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (once && entry.isIntersecting) observer.disconnect();
    }, { rootMargin: once ? '350px' : '0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [once]);
  return [observe, visible] as const;
}
