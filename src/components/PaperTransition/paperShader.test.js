import { fragment, getCoverBounds, getPaperPhase, getTransitionProgress } from './paperShader';
import { createSceneNoise } from './sceneNoise';

test('measures and clamps progress from each transition bounds in either direction', () => {
  expect(getTransitionProgress(20, 1600, 800)).toBe(0);
  expect(getTransitionProgress(-200, 1600, 800)).toBe(0.25);
  expect(getTransitionProgress(-600, 1600, 800)).toBe(0.75);
  expect(getTransitionProgress(-900, 1600, 800)).toBe(1);
  expect(getTransitionProgress(-400, 1200, 600)).toBeCloseTo(2 / 3);
});

test('paper fully covers before it fades, and leaves no cover at either end', () => {
  expect(getPaperPhase(0)).toEqual({ rise: 0, opacity: 1 });
  expect(getPaperPhase(0.7)).toEqual({ rise: 1, opacity: 1 });
  expect(getPaperPhase(1)).toEqual({ rise: 1, opacity: 0 });
});

test('creates and reuses a deterministic tileable 256px RGBA scene-noise resource', () => {
  const noise = createSceneNoise();
  expect(noise).toBe(createSceneNoise());
  expect(noise.width).toBe(256);
  expect(noise.height).toBe(256);
  expect(noise.data).toHaveLength(256 * 256 * 4);
  expect(new Set(noise.data.filter((_, index) => index % 4 === 0)).size).toBeGreaterThan(1);
  expect(noise.data.filter((_, index) => index % 4 === 3).every(value => value === 255)).toBe(true);

  const red = (x, y) => noise.data[(y * noise.width + x) * 4];
  let seamDifference = 0;
  let interiorDifference = 0;
  for (let y = 0; y < noise.height; y++) {
    seamDifference += Math.abs(red(0, y) - red(noise.width - 1, y));
    for (let x = 0; x < noise.width - 1; x++) {
      interiorDifference += Math.abs(red(x, y) - red(x + 1, y));
    }
  }
  expect(seamDifference / noise.height).toBeLessThan(interiorDifference / (noise.height * (noise.width - 1)) * 2);
});

test('uses aspect-corrected drifting scene noise to soften the paper edge', () => {
  expect(fragment).toContain('texture(tNoise, p).r * 2.0 - 1.0');
  expect(fragment).toContain('vec2 noiseUv = vec2(uv.x * aspect, uv.y)');
  expect(fragment).toContain('vec2 drift = vec2(uTime * 0.006, -uTime * 0.004)');
  expect(fragment).toContain('+ curve + (broad + detail + grit * 0.06) * envelope');
  expect(fragment).toContain('smoothstep(-antialias, antialias, distanceToEdge)');
});

test('maps the section background using centered cover coordinates', () => {
  expect(getCoverBounds(
    { left: 0, top: 200, width: 1000, height: 800 }, 500, 1000, 1000, 800
  )).toEqual([0, -0.5, 1, 2.5]);
  expect(getCoverBounds(
    { left: 20, top: -100, width: 400, height: 800 }, 1000, 500, 1000, 800
  )).toEqual([-0.58, -0.125, 1.6, 1]);
});
