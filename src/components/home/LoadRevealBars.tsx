import React, { useEffect, useRef, useState } from 'react';

interface LoadRevealBarsProps {
  ready: boolean;
  reducedMotion: boolean;
  onIntroDone: () => void;
}

const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * Staggered vertical bar reveal measured from the Cliff House spec:
 * 10 columns (5 on mobile), 280ms sweep, 52ms stagger (90ms on mobile).
 */
export const LoadRevealBars: React.FC<LoadRevealBarsProps> = ({
  ready,
  reducedMotion,
  onIntroDone,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedRef = useRef(false);
  const introCalledRef = useRef(false);
  const [hidden, setHidden] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setHidden(true);
      if (!introCalledRef.current) {
        introCalledRef.current = true;
        onIntroDone();
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawState = (ms: number, gc: number, bar: number, stag: number) => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#F3EBDD';

      for (let c = 0; c < gc; c++) {
        const p = easeIO(clamp01((ms - c * stag) / bar));
        if (p < 1) {
          const x0 = Math.round((c * w) / gc);
          const x1 = Math.round(((c + 1) * w) / gc);
          const y0 = Math.round(p * h);
          ctx.fillRect(x0, y0, x1 - x0, h - y0);
        }
      }
    };

    const isSmall = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const gc = isSmall ? 5 : 10;
    const bar = 280;
    const stag = isSmall ? 90 : 52;
    const dur = (gc - 1) * stag + bar;

    // Draw initial covered state immediately
    drawState(0, gc, bar, stag);

    let rafId = 0;
    let startTimer = 0;
    let introTimer = 0;
    let hideTimer = 0;

    const startReveal = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      startTimer = window.setTimeout(() => {
        const t0 = performance.now();
        const step = (now: number) => {
          const ms = now - t0;
          drawState(ms, gc, bar, stag);
          if (ms < dur) {
            rafId = window.requestAnimationFrame(step);
          }
        };
        rafId = window.requestAnimationFrame(step);
      }, 150);

      introTimer = window.setTimeout(() => {
        if (!introCalledRef.current) {
          introCalledRef.current = true;
          onIntroDone();
        }
      }, Math.max(0, 150 + dur - 250));

      hideTimer = window.setTimeout(() => {
        setHidden(true);
      }, 150 + dur + 100);
    };

    if (ready) {
      startReveal();
    }

    const failsafe = window.setTimeout(startReveal, 1600);

    return () => {
      window.clearTimeout(failsafe);
      window.clearTimeout(startTimer);
      window.clearTimeout(introTimer);
      window.clearTimeout(hideTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ready, reducedMotion, onIntroDone]);

  if (hidden) return null;

  return <canvas ref={canvasRef} className="vh-cells" aria-hidden="true" />;
};
