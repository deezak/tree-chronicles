import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./PolaroidFocus.css";

// Where the enlarged (viewport-centred) polaroid must move to sit on the small one.
function transformToSource(source, target, rotate) {
  const rect = source.getBoundingClientRect();
  const x = rect.left + rect.width / 2 - window.innerWidth / 2;
  const y = rect.top + rect.height / 2 - window.innerHeight / 2;
  const scale = source.offsetWidth / target.offsetWidth || 0.1;

  return `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`;
}

// Short titles stay on one line. Longer ones take two, shrinking only as far as needed.
function fitCaption(caption) {
  caption.classList.remove("is-long");
  caption.style.fontSize = "";
  if (caption.scrollWidth <= caption.clientWidth) return;

  const fullSize = parseFloat(window.getComputedStyle(caption).fontSize);
  caption.classList.add("is-long");
  let size;
  const resize = (next) => {
    size = next;
    caption.style.fontSize = `${size}px`;
  };
  // offsetHeight ignores tall handwritten strokes; 0.4 and 1.1 match the CSS.
  const lineCount = () => Math.round((caption.offsetHeight / size - 0.4) / 1.1);

  resize(fullSize * 0.85);
  // A title only just too long would fit one smaller line, so keep it full size.
  if (lineCount() < 2) resize(fullSize);
  while (size > 10 && lineCount() > 2) resize(size - 1);
}

export default function PolaroidFocus({ marker, source, onOpen, onClosed }) {
  const cardRef = useRef(null);
  const [phase, setPhase] = useState("entering");
  const [sourceTransform, setSourceTransform] = useState(null);
  // The card takes its size from the photo, so it can't be measured before that loads.
  const [imageReady, setImageReady] = useState(!marker.image);
  const rotate = marker.rotate || 0;

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (card.querySelector("img")?.complete) setImageReady(true);
  }, []);

  useLayoutEffect(() => {
    if (!imageReady) return undefined;

    const card = cardRef.current;
    const fit = () => fitCaption(card.querySelector("span"));
    fit();
    window.addEventListener("resize", fit);
    setSourceTransform(transformToSource(source, card, rotate));
    source.style.visibility = "hidden";

    return () => {
      window.removeEventListener("resize", fit);
      source.style.visibility = "";
    };
  }, [imageReady, source, rotate]);

  useLayoutEffect(() => {
    if (phase !== "entering" || !sourceTransform) return;

    // Force the starting position to be styled so the change to "open" animates.
    cardRef.current.getBoundingClientRect();
    setPhase("open");
    cardRef.current.focus({ preventScroll: true });
  }, [phase, sourceTransform]);

  const close = useCallback(() => {
    // The globe keeps spinning, so measure the small polaroid again.
    setSourceTransform(transformToSource(source, cardRef.current, rotate));
    setPhase("closing");
  }, [source, rotate]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [close]);

  const handleTransitionEnd = (event) => {
    if (
      phase === "closing" &&
      event.target === event.currentTarget &&
      event.propertyName === "transform"
    ) {
      onClosed();
    }
  };

  return createPortal(
    <div className={`polaroid-focus is-${phase}`}>
      <button
        type="button"
        className="polaroid-focus-backdrop"
        aria-label="Put polaroid back"
        onClick={close}
      />
      <button
        ref={cardRef}
        type="button"
        className="polaroid-focus-card"
        aria-label={`Read article: ${marker.article?.title || marker.caption}`}
        style={{
          transform:
            phase === "open"
              ? "translate(-50%, -50%)"
              : sourceTransform || undefined,
          visibility: sourceTransform ? undefined : "hidden",
        }}
        onClick={onOpen}
        onTransitionEnd={handleTransitionEnd}
      >
        {marker.image ? (
          <img
            src={marker.image}
            alt={marker.caption}
            onLoad={() => setImageReady(true)}
            onError={() => setImageReady(true)}
          />
        ) : (
          <div className="polaroid-focus-placeholder" aria-hidden="true" />
        )}
        <span>{marker.article?.title || ""}</span> 
        {/* <span>{marker.caption}</span> */}
      </button>
    </div>,
    document.body
  );
}
