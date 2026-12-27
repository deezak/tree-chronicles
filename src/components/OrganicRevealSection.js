import React, { useEffect, useRef } from 'react';
import './OrganicRevealSection.css';

const smoothstep = (start, end, value) => {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

const OrganicRevealSection = ({ id, className = '', children }) => {
  const rootRef = useRef(null);
  const destinationRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const destination = destinationRef.current;
    if (!root || !destination) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const update = () => {
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = smoothstep(0.05, 0.9, Math.max(0, Math.min(1, -rect.top / travel)));
      const points = [];
      for (let index = 0; index <= 20; index += 1) {
        const ratio = index / 20;
        const y = 100 + 12 - progress * 112 +
          Math.sin(ratio * 13 + progress * 8) * 4 +
          Math.sin(ratio * 29 - progress * 12) * 1.5;
        points.push(`${(ratio * 100).toFixed(2)}% ${Math.max(-25, y).toFixed(2)}%`);
      }
      destination.style.clipPath = `polygon(0 100%, ${points.join(',')}, 100% 100%)`;
      root.style.setProperty('--organic-progress', progress.toFixed(4));
      root.style.setProperty('--organic-edge', `${(100 + 12 - progress * 112).toFixed(2)}%`);
    };

    let frame = 0;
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
    <section ref={rootRef} id={id} className={`organic-reveal-section ${className}`.trim()}>
      <div className="organic-reveal-pin">
        <div ref={destinationRef} className="organic-reveal-destination">
          {children}
        </div>
        <div className="organic-reveal-edge" aria-hidden="true" />
      </div>
    </section>
  );
};

export default OrganicRevealSection;
