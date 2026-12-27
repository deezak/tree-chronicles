import React, { useEffect, useRef } from 'react';
import './HomeStoryStage.css';

const smoothstep = (start, end, value) => {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

const HomeStoryStage = ({ children, destination, id, variant = 'paper' }) => {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const destinationRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    const destinationElement = destinationRef.current;
    if (!root || !pin || !destinationElement) return undefined;

    let frame = 0;
    let progress = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const update = () => {
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      progress = smoothstep(0.08, 2, Math.max(0, Math.min(1, -rect.top / travel)));

      const edgePoints = [];
      const pointCount = 18;
      for (let index = 0; index <= pointCount; index += 1) {
        const ratio = index / pointCount;
        const x = ratio * 100;
        const base = 100 + 15 - progress * 115;
        const edge =
          base +
          Math.sin(ratio * 11 + progress * 7) * 4.2 +
          Math.sin(ratio * 31 - progress * 13) * 1.8;
        edgePoints.push(`${x.toFixed(2)}% ${Math.max(-25, edge).toFixed(2)}%`);
      }

      destinationElement.style.clipPath = `polygon(0 100%, ${edgePoints.join(',')}, 100% 100%)`;
      root.style.setProperty('--story-progress', progress.toFixed(4));
      const contentElement = pin.querySelector('.home-story-content');
      if (contentElement) {
        contentElement.style.transform = `translate3d(0, ${(-progress * 38).toFixed(2)}vh, 0)`;
        contentElement.style.opacity = Math.max(0, 1 - progress * 1.15).toFixed(3);
      }

    };

    const render = () => {
      update();
      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    if (reducedMotion) {
      window.addEventListener('scroll', update, { passive: true });
      update();
    } else {
      frame = window.requestAnimationFrame(render);
    }
    window.addEventListener('resize', update);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      if (reducedMotion) window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id={id}
      className={`home-story-stage home-story-stage--${variant}`}
      aria-label="Organic section transition"
    >
      <div ref={pinRef} className="home-story-pin">
        <div ref={destinationRef} className="home-story-destination">
          {destination}
        </div>
        <div className="home-story-content">{children}</div>
      </div>
    </section>
  );
};

export default HomeStoryStage;
