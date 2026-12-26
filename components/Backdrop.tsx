'use client';
import { useEffect, useRef, useState } from 'react';
import type { createStage, StageEvent } from './scene/stage';

/** Tells the background what is happening. Does nothing while the 3D scene is not running. */
export const stage = (type: StageEvent['type'], food?: string) => window.dispatchEvent(new CustomEvent('stage', { detail: { type, food } }));

/** Phones that would pay for 3D in data, battery or patience keep the still picture. "3g" is not one of them:
 *  browsers say it of any link slower than 270 ms, and the scene is 147 KB, fetched after the page is usable. */
function wants3d() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  return !matchMedia('(prefers-reduced-motion: reduce)').matches && !n.connection?.saveData && !/2g/.test(n.connection?.effectiveType ?? '') && (n.deviceMemory ?? 8) >= 4;
}

export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createStage>>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!wants3d()) return;
    const still = localStorage.getItem('motion') === 'off';
    setPaused(still);
    let gone = false;
    const off = () => { setLive(false); document.documentElement.classList.remove('live'); };
    const start = async () => {
      try {
        const { createStage } = await import('./scene/stage');
        if (gone || !canvas.current) return;
        scene.current = createStage(canvas.current, { live: () => { setLive(true); document.documentElement.classList.add('live'); }, failed: off });
        if (still) setTimeout(() => scene.current?.setStill(true), 2500);
      } catch { /* no WebGL, or the file did not load: the still picture stays */ }
    };
    const idle = 'requestIdleCallback' in window ? requestIdleCallback(() => void start(), { timeout: 2000 }) : setTimeout(start, 500);
    const hear = (e: Event) => scene.current?.send((e as CustomEvent<StageEvent>).detail);
    window.addEventListener('stage', hear);
    return () => {
      gone = true;
      if ('cancelIdleCallback' in window) cancelIdleCallback(idle as number); else clearTimeout(idle as number);
      window.removeEventListener('stage', hear);
      scene.current?.dispose();
      scene.current = null;
      off();
    };
  }, []);

  const toggle = () => {
    localStorage.setItem('motion', paused ? 'on' : 'off');
    scene.current?.setStill(!paused);
    setPaused(!paused);
  };

  return (
    <>
      <canvas ref={canvas} className="backdrop" aria-hidden="true" />
      {live && (
        <button className="motion" onClick={toggle} aria-label={paused ? 'Play background motion' : 'Pause background motion'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M8 5v14M16 5v14" />}</svg>
        </button>
      )}
    </>
  );
}
