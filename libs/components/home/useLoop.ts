import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** Milliseconds inside an endless loop. With reduced motion it stays on the last frame. */
export function useLoop(length: number): number {
  const reduced = useReducedMotion();
  const [ms, setMs] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    const id = window.setInterval(() => setMs((Date.now() - start) % length), 100);
    return () => window.clearInterval(id);
  }, [length, reduced]);

  return reduced ? length - 1 : ms;
}
