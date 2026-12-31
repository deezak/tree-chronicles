import { clamp, smoothstep } from '../../homeMotion';

export const getTransitionProgress = (top, height, viewportHeight) =>
  clamp(-top / Math.max(1, height - viewportHeight));

export const getPaperPhase = progress => ({
  rise: smoothstep(0, 0.7, progress),
  opacity: 1 - smoothstep(0.72, 1, progress),
});

export const getCoverBounds = (rect, imageWidth, imageHeight, viewportWidth, viewportHeight) => {
  const scale = Math.max(rect.width / imageWidth, rect.height / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return [
    (rect.left + (rect.width - width) / 2) / viewportWidth,
    (rect.top + (rect.height - height) / 2) / viewportHeight,
    width / viewportWidth,
    height / viewportHeight,
  ];
};

export const vertex = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const fragment = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;
uniform sampler2D tNoise;
uniform sampler2D tPaper;
uniform vec2 uResolution;
uniform vec4 uPaperBounds;
uniform float uTexturedPaper;
uniform float uSolidPaper;
uniform vec3 uPaperColor;
uniform float uProgress;
uniform float uOpacity;
uniform float uTime;

float noiseAt(vec2 p) {
  return texture(tNoise, p).r * 2.0 - 1.0;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float x = uv.x - 0.5;
  float curve = 0.17 * (1.0 - 4.0 * x * x) + 0.035 * x;
  vec2 drift = vec2(uTime * 0.006, -uTime * 0.004);
  vec2 noiseUv = vec2(uv.x * aspect, uv.y);
  float broad = noiseAt(noiseUv * 0.72 + drift) * 0.2;
  float detail = noiseAt(noiseUv * 1.8 - drift * 1.4) * 0.09;
  float grit = noiseAt(noiseUv * 6.0 + vec2(0.37, 0.61));
  // Ease the noise out at both ends so the stronger edge never leaves stray patches.
  float envelope = smoothstep(0.0, 0.18, uProgress) * (1.0 - smoothstep(0.82, 1.0, uProgress));
  float edge = mix(-0.25, 1.25, uProgress) + curve + (broad + detail + grit * 0.06) * envelope;
  float distanceToEdge = edge - uv.y;
  float antialias = max(1.5 / uResolution.y, 0.001);
  float paper = smoothstep(-antialias, antialias, distanceToEdge);
  float grain = noiseAt(noiseUv * 1.8 + drift * 0.2);
  float fibers = noiseAt(noiseUv * vec2(4.0, 1.6));
  vec3 color = vec3(0.84, 0.79, 0.68) + grain * 0.11 + fibers * 0.05 + grit * 0.08;
  if (uTexturedPaper > 0.5) {
    vec2 paperUv = (vec2(uv.x, 1.0 - uv.y) - uPaperBounds.xy) / uPaperBounds.zw;
    paperUv.y = 1.0 - abs(1.0 - mod(paperUv.y, 2.0));
    vec3 background = texture(tPaper, vec2(paperUv.x, 1.0 - paperUv.y)).rgb;
    color = mix(background, vec3(241.0, 237.0, 226.0) / 255.0, 0.62);
  } else if (uSolidPaper > 0.5) {
    color = uPaperColor;
  }
  float rim = exp(-abs(distanceToEdge) * 140.0) *
    (0.12 + 0.04 * sin(uTime * 2.0 + uv.x * 14.0));
  color += vec3(1.0, 0.89, 0.67) * rim;
  fragColor = vec4(color, paper * uOpacity);
}
`;
