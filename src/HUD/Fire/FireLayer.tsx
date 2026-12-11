import { useEffect, useRef } from 'react';
import type { FireStyle } from './fireLogic';
import { drawPixelGlow } from './pixelGlow';
import './fire.css';

export default function FireLayer({style, kind}: {style: FireStyle; kind: 'player' | 'team'}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (style === 'off' || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      drawPixelGlow(canvas, ctx, (now-start)/1000);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) drawPixelGlow(canvas, ctx, 0);
      else frame = requestAnimationFrame(tick);
    };
    const resize = () => { if (reduced.matches) drawPixelGlow(canvas, ctx, 0); };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reduced.addEventListener('change', sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, [style, kind]);
  if (style === 'off') return null;
  return <canvas ref={ref} className={`z16-hotfx kind-${kind}`} aria-hidden="true" />;
}
