import { useEffect, useRef, useCallback } from "react";
import createGlobe from "cobe";

export default function CobeGlobe({
  markers = [],
  className = "",
  speed = 0.003,
  onMarkerClick,
}) {
  const canvasRef = useRef(null);
  const pointerInteracting = useRef(null);
  const dragOffset = useRef({ phi: 0, theta: 0 });
  const phiOffsetRef = useRef(0);
  const thetaOffsetRef = useRef(0);
  const isPausedRef = useRef(false);

  const handlePointerDown = useCallback((event) => {
    pointerInteracting.current = { x: event.clientX, y: event.clientY };
    if (canvasRef.current) canvasRef.current.classList.add("is-grabbing");
    isPausedRef.current = true;
  }, []);

  const handlePointerUp = useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi;
      thetaOffsetRef.current += dragOffset.current.theta;
      dragOffset.current = { phi: 0, theta: 0 };
    }

    pointerInteracting.current = null;
    if (canvasRef.current) canvasRef.current.classList.remove("is-grabbing");
    isPausedRef.current = false;
  }, []);

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (pointerInteracting.current !== null) {
        dragOffset.current = {
          phi: (event.clientX - pointerInteracting.current.x) / 300,
          theta: (event.clientY - pointerInteracting.current.y) / 1000,
        };
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [handlePointerUp]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let globe = null;
    let animationId;
    let visibilityObserver;
    let phi = 0;

    const init = () => {
      const width = canvas.offsetWidth;
      if (width === 0 || globe) return;

      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width,
        height: width,
        phi: 0,
        theta: 0.2,
        dark: 0,
        diffuse: 1.5,
        mapSamples: 10000,
        mapBrightness: 9,
        baseColor: [1, 0.78, 0.12],
        markerColor: [0, 0, 0],
        glowColor: [1, 0.86, 0.35],
        markerElevation: 0.02,
        markers: markers.map((marker) => ({
          location: marker.location,
          size: 0.02,
          id: marker.id,
        })),
        arcs: [],
        opacity: 0.85,
      });

      // Skip drawing while the globe is off screen so it can't slow down scrolling.
      let visible = true;
      if (window.IntersectionObserver) {
        visibilityObserver = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        visibilityObserver.observe(canvas);
      }

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        if (!visible) return;
        if (!isPausedRef.current) phi += speed;
        globe.update({
          phi: phi + phiOffsetRef.current + dragOffset.current.phi,
          theta: 0.2 + thetaOffsetRef.current + dragOffset.current.theta,
        });
      };

      animate();
      window.setTimeout(() => {
        if (canvas) canvas.style.opacity = "1";
      });
    };

    if (canvas.offsetWidth > 0) {
      init();
    } else {
      const resizeObserver = new ResizeObserver((entries) => {
        if (entries[0]?.contentRect.width > 0) {
          resizeObserver.disconnect();
          init();
        }
      });
      resizeObserver.observe(canvas);
    }

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      visibilityObserver?.disconnect();
      if (globe) globe.destroy();
    };
  }, [markers, speed]);

  return (
    <div className={`cobe-globe relative aspect-square select-none ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        style={{
          width: "100%",
          height: "100%",
          opacity: 0,
          transition: "opacity 1.2s ease",
          borderRadius: "50%",
          touchAction: "none",
        }}
      />

      {markers.map((marker) => (
        <button
          key={marker.id}
          type="button"
          className="cobe-polaroid"
          aria-label={`Open article: ${marker.article?.title || marker.caption}`}
          onClick={(event) => {
            event.stopPropagation();
            onMarkerClick?.(marker, event.currentTarget);
          }}
          style={{
            positionAnchor: `--cobe-${marker.id}`,
            bottom: "anchor(top)",
            left: "anchor(center)",
            transform: `translateX(-50%) rotate(${marker.rotate || 0}deg)`,
            opacity: `var(--cobe-visible-${marker.id}, 0)`,
            filter: `blur(calc((1 - var(--cobe-visible-${marker.id}, 0)) * 8px))`,
          }}
        >
          {marker.image ? (
            <img src={marker.image} alt={marker.caption} />
          ) : (
            <div className="cobe-polaroid-placeholder" aria-hidden="true" />
          )}
          <span>{marker.caption}</span>
        </button>
      ))}
    </div>
  );
}
