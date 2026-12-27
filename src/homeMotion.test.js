import { isHomeBackgroundLight } from './homeMotion';

const view = {
  width: 1000,
  height: 800,
  x: 100,
  y: 400,
  incoming: { top: -400, height: 1600 },
  outgoing: { top: 800, height: 1600 },
  incomingActive: false,
  outgoingActive: false,
};

test('switches contrast when the navigation enters or leaves the blog background', () => {
  expect(isHomeBackgroundLight({ ...view, blog: { top: 500, bottom: 1500 } })).toBe(false);
  expect(isHomeBackgroundLight({ ...view, blog: { top: 0, bottom: 1000 } })).toBe(true);
  expect(isHomeBackgroundLight({ ...view, blog: { top: -1200, bottom: -200 } })).toBe(false);
});

test('follows the rising paper and its reverse at the blog and map boundaries', () => {
  const entering = { ...view, blog: { top: 600, bottom: 1600 }, incomingActive: true };
  expect(isHomeBackgroundLight({ ...entering, incoming: { top: -100, height: 1600 } })).toBe(false);
  expect(isHomeBackgroundLight({ ...entering, y: 700, incoming: { top: -100, height: 1600 } })).toBe(false);
  expect(isHomeBackgroundLight({ ...entering, incoming: { top: -600, height: 1600 } })).toBe(true);
  const leaving = { ...view, blog: { top: -1200, bottom: 100 }, outgoingActive: true };
  expect(isHomeBackgroundLight({ ...leaving, outgoing: { top: -100, height: 1600 } })).toBe(true);
  expect(isHomeBackgroundLight({ ...leaving, outgoing: { top: -600, height: 1600 } })).toBe(false);
});
