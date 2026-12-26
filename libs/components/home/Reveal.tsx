import React, { useEffect, useRef, useState } from 'react';

/**
 * Calm fade and slide when a block scrolls into view (once).
 * Content already on screen, or a visitor who prefers reduced motion, sees no animation.
 */
const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'plain' | 'hidden' | 'shown'>('plain');

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState('hidden');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState('shown');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -60px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const motion =
    state === 'hidden' ? 'translate-y-6 opacity-0' : state === 'shown' ? 'transition duration-700 ease-out' : '';

  return (
    <div ref={ref} className={`${className} ${motion}`} style={state === 'shown' ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
};

export default Reveal;
