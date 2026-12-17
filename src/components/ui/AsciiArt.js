import React, { useEffect, useRef } from 'react';
import './AsciiArt.css';

const AsciiArt = ({
  text,
  mode = 'ascii',
  animation = 'scramble',
  columns = 72,
  fontSize = 9,
  loop = false,
  ariaLabel,
  textAlign = 'left',
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const lines = String(text).split(/\r?\n/);
    const gridWidth = Math.max(1, Math.floor(columns));
    const glyphSize = Math.max(1, fontSize);
    const lineHeight = Math.ceil(glyphSize * 1.3);
    const gridHeight = Math.max(1, lines.length * lineHeight);
    let cancelled = false;
    let animationFrame;
    let startTime;

    const render = () => {
      if (cancelled || canvasRef.current !== canvas) return;

      const source = document.createElement('canvas');
      source.width = gridWidth;
      source.height = gridHeight;

      const sourceContext = source.getContext('2d');
      if (!sourceContext) return;

      sourceContext.clearRect(0, 0, gridWidth, gridHeight);
      sourceContext.fillStyle = '#fff';
      sourceContext.font = `${glyphSize}px bugoth, sans-serif`;
      sourceContext.textAlign = textAlign;
      sourceContext.textBaseline = 'middle';

      lines.forEach((line, index) => {
        sourceContext.fillText(
          line,
          textAlign === 'left' ? 0 : gridWidth / 2,
          index * lineHeight + lineHeight / 2,
          gridWidth - 2
        );
      });

      canvas.width = gridWidth;
      canvas.height = gridHeight;

      const pixels = [];
      const imageData = sourceContext.getImageData(0, 0, gridWidth, gridHeight);
      for (let y = 0; y < gridHeight; y += 1) {
        for (let x = 0; x < gridWidth; x += 1) {
          const alpha = imageData.data[(y * gridWidth + x) * 4 + 3];
          if (alpha > 48) pixels.push({ x, y });
        }
      }

      if (animation === 'scramble') {
        for (let index = pixels.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [pixels[index], pixels[swapIndex]] = [pixels[swapIndex], pixels[index]];
        }
      }

      const color = window.getComputedStyle(canvas).color;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const shouldAnimate = animation !== 'none' && !reducedMotion && pixels.length > 0;

      const draw = (timestamp) => {
        if (startTime === undefined) startTime = timestamp;

        const cycleDuration = 1100;
        const animationDuration = 750;
        const elapsed = loop
          ? (timestamp - startTime) % cycleDuration
          : Math.min(timestamp - startTime, animationDuration);
        const progress = shouldAnimate
          ? Math.min(elapsed / animationDuration, 1)
          : 1;
        const visiblePixels = Math.ceil(progress * pixels.length);

        context.clearRect(0, 0, gridWidth, gridHeight);
        context.fillStyle = color;
        for (let index = 0; index < visiblePixels; index += 1) {
          const pixel = pixels[index];
          context.fillRect(pixel.x, pixel.y, 1, 1);
        }

        if (shouldAnimate && (loop || progress < 1)) {
          animationFrame = window.requestAnimationFrame(draw);
        }
      };

      animationFrame = window.requestAnimationFrame(draw);
    };

    const fontReady = document.fonts?.load
      ? document.fonts.load(`${glyphSize}px bugoth`, lines.join(' '))
      : Promise.resolve();
    fontReady.then(render);

    return () => {
      cancelled = true;
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, [animation, columns, fontSize, loop, text, textAlign]);

  return (
    <div
      className="ascii-art"
      style={{ width: `${columns * fontSize}px` }}
      role="img"
      aria-label={ariaLabel || String(text).replace(/\s+/g, ' ')}
      data-mode={mode}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
};

export default AsciiArt;
