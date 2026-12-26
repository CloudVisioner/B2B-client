import React, { useEffect, useRef } from 'react';

/**
 * Dark mode only: soft network of points joined by faint indigo lines, drifting slowly.
 * Hidden in light mode (CSS). Under reduced motion it draws one still frame.
 */
const POINTS = 46;
const LINK_DISTANCE = 230;

const NetworkLines: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      // Size from the parent: the canvas itself is display:none until the dark theme is applied.
      const box = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box?.clientWidth || 0;
      h = box?.clientHeight || 0;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pts = Array.from({ length: POINTS }, () => ({
      x: Math.random() * (w || 1200),
      y: Math.random() * (h || 900),
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(129, 140, 248, ${0.32 * (1 - d / LINK_DISTANCE)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        const twinkle = reducedMotion ? 0.7 : 0.55 + 0.45 * Math.sin(time / 900 + p.phase);
        ctx.fillStyle = `rgba(165, 180, 252, ${0.55 * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reducedMotion) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const observer = new ResizeObserver(() => {
      resize();
      for (const p of pts) {
        p.x = Math.min(p.x, w);
        p.y = Math.min(p.y, h);
      }
    });
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reducedMotion]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[1] hidden h-full w-full dark:block" />;
};

export default NetworkLines;
