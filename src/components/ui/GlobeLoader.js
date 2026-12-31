import React, { useEffect, useRef } from 'react';
import CobeGlobe from './CobeGlobe';
import './GlobeLoader.css';

// The ring is drawn on a tiny grid and scaled up so every cell reads as a pixel.
const GRID = 56;
const NO_MARKERS = [];
const FRAME_MS = 80;

// Firestore reports no percentage, so progress eases towards, but never reaches, full.
export const getLoadingProgress = elapsed => 0.94 * (1 - Math.exp(-elapsed / 1300));

const noise = (x, y, tick) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + tick * 74.7) * 43758.5453;
  return value - Math.floor(value);
};

export const drawRing = (context, progress, tick) => {
  const center = GRID / 2;
  context.clearRect(0, 0, GRID, GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const dx = x + 0.5 - center;
      const dy = y + 0.5 - center;
      const jitter = (noise(x, y, tick) - 0.5) * 2.4;
      const offset = Math.abs(Math.hypot(dx, dy) + jitter - (center - 3));
      if (offset > 1.9) continue;

      const turn = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      const grain = noise(y, x, tick + 1);
      const filled = turn <= progress + (grain - 0.5) * 0.05;
      if (!filled && grain > 0.45) continue;

      context.globalAlpha = filled ? 0.55 + grain * 0.45 : 0.22;
      context.fillStyle = grain < 0.18 ? '#d2b138' : '#ffe550';
      context.fillRect(x, y, 1, 1);
    }
  }
  context.globalAlpha = 1;
};

const GlobeLoader = () => {
  const ringRef = useRef(null);

  useEffect(() => {
    const context = ringRef.current.getContext('2d');
    if (!context) return undefined;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      drawRing(context, 0.75, 0);
      return undefined;
    }

    let tick = 0;
    const startedAt = Date.now();
    drawRing(context, 0, tick);
    const timer = window.setInterval(() => {
      tick += 1;
      drawRing(context, getLoadingProgress(Date.now() - startedAt), tick);
    }, FRAME_MS);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="globe-loader" role="progressbar" aria-label="Loading">
      <div className="globe-loader-orbit" aria-hidden="true">
        <CobeGlobe className="globe-loader-globe" markers={NO_MARKERS} speed={0.02} />
        <canvas ref={ringRef} className="globe-loader-ring" width={GRID} height={GRID} />
      </div>
    </div>
  );
};

export default GlobeLoader;
