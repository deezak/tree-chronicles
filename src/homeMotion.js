export const clamp = (value, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));

export const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const isHomeBackgroundLight = ({
  blog, incoming, outgoing, incomingActive, outgoingActive, x, y, width, height,
}) => {
  const isBelowEdge = rect => {
    const progress = clamp(-rect.top / Math.max(1, rect.height - height));
    const rise = smoothstep(0, 0.7, progress);
    const horizontal = x / Math.max(1, width) - 0.5;
    const curve = 0.17 * (1 - 4 * horizontal * horizontal) + 0.035 * horizontal;
    return 1 - y / Math.max(1, height) < -0.25 + 1.5 * rise + curve;
  };

  if (outgoingActive && outgoing && isBelowEdge(outgoing)) return false;
  if (incomingActive && incoming) return isBelowEdge(incoming);
  return y >= blog.top && y < blog.bottom + (outgoingActive ? height : 0);
};

export const getHomeMotion = (scrollY, viewportHeight, storyTop, storyHeight) => {
  const storyProgress = clamp(
    (scrollY - (storyTop - viewportHeight * 0.15)) /
      Math.max(1, storyHeight - viewportHeight)
  );

  return {
    storyProgress,
    scroll: clamp(scrollY / Math.max(1, viewportHeight)),
    transition: smoothstep(0.08, 0.82, storyProgress),
    rail: smoothstep(0.08, 0.55, scrollY / Math.max(1, viewportHeight)),
    sidekick: smoothstep(0.65, 0.92, storyProgress),
    paper: smoothstep(0.82, 1, storyProgress),
  };
};