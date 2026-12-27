import { createNoiseData, getCoverBounds, getPaperPhase, getTransitionProgress } from './paperShader';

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

test('generates repeatable non-uniform opaque noise data', () => {
  const noise = createNoiseData(8);
  expect(noise).toHaveLength(8 * 8 * 4);
  expect(noise).toEqual(createNoiseData(8));
  expect(new Set(noise.filter((_, index) => index % 4 === 0)).size).toBeGreaterThan(1);
  expect(noise.filter((_, index) => index % 4 === 3).every(value => value === 255)).toBe(true);
});

test('maps the section background using centered cover coordinates', () => {
  expect(getCoverBounds(
    { left: 0, top: 200, width: 1000, height: 800 }, 500, 1000, 1000, 800
  )).toEqual([0, -0.5, 1, 2.5]);
  expect(getCoverBounds(
    { left: 20, top: -100, width: 400, height: 800 }, 1000, 500, 1000, 800
  )).toEqual([-0.58, -0.125, 1.6, 1]);
});
