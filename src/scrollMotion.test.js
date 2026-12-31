import { setupScrollMotion } from './scrollMotion';

jest.mock('lenis', () => function Lenis() { this.destroy = () => {}; });
jest.mock('lenis/dist/lenis.css', () => ({}));

test('a second setup still observes headings the first one never revealed', () => {
  const observe = jest.fn();
  window.IntersectionObserver = jest.fn(() => ({ observe, unobserve: jest.fn(), disconnect: jest.fn() }));
  document.body.innerHTML = '<h2>Title</h2>';
  const heading = document.querySelector('h2');

  setupScrollMotion()();
  const cleanup = setupScrollMotion();

  expect(observe.mock.calls).toEqual([[heading], [heading]]);
  cleanup();
});
