const SIZE = 256;
const SEED = 1926;
const PERIODS = [2, 4, 8, 16];
const GRADIENTS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [Math.SQRT1_2, Math.SQRT1_2],
  [-Math.SQRT1_2, Math.SQRT1_2],
  [Math.SQRT1_2, -Math.SQRT1_2],
  [-Math.SQRT1_2, -Math.SQRT1_2],
];

let sceneNoise;

const fade = value => value * value * value * (value * (value * 6 - 15) + 10);
const interpolate = (start, end, amount) => start + (end - start) * amount;
const wrap = (value, period) => ((value % period) + period) % period;

const gradientAt = (x, y) => {
  let hash = (
    Math.imul(x + 1, 374761393) +
    Math.imul(y + 1, 668265263) +
    Math.imul(SEED, 1442695041)
  ) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0;
  hash = (hash ^ (hash >>> 16)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
};

const gradientNoise = (x, y, period) => {
  const scaledX = x * period;
  const scaledY = y * period;
  const cellX = Math.floor(scaledX);
  const cellY = Math.floor(scaledY);
  const localX = scaledX - cellX;
  const localY = scaledY - cellY;
  const x0 = wrap(cellX, period);
  const x1 = wrap(cellX + 1, period);
  const y0 = wrap(cellY, period);
  const y1 = wrap(cellY + 1, period);
  const dot = (gradientX, gradientY, offsetX, offsetY) =>
    gradientX * offsetX + gradientY * offsetY;
  const top = interpolate(
    dot(...gradientAt(x0, y0), localX, localY),
    dot(...gradientAt(x1, y0), localX - 1, localY),
    fade(localX)
  );
  const bottom = interpolate(
    dot(...gradientAt(x0, y1), localX, localY - 1),
    dot(...gradientAt(x1, y1), localX - 1, localY - 1),
    fade(localX)
  );
  return interpolate(top, bottom, fade(localY));
};

export const createSceneNoise = () => {
  if (sceneNoise) return sceneNoise;
  const data = new Uint8Array(SIZE * SIZE * 4);
  const weights = PERIODS.map((_, octave) => 0.5 ** octave);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = (x + 0.5) / SIZE;
      const v = (y + 0.5) / SIZE;
      let value = 0;
      PERIODS.forEach((period, octave) => {
        value += gradientNoise(u, v, period) * weights[octave];
      });
      const normalized = Math.max(-1, Math.min(1, value / totalWeight / Math.SQRT1_2));
      const gray = Math.round((normalized * 0.5 + 0.5) * 255);
      const index = (y * SIZE + x) * 4;
      data[index] = gray;
      data[index + 1] = gray;
      data[index + 2] = gray;
      data[index + 3] = 255;
    }
  }

  sceneNoise = Object.freeze({ data, width: SIZE, height: SIZE });
  return sceneNoise;
};
