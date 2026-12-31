import React from 'react';
import { act, render, screen } from '@testing-library/react';
import GlobeLoader, { getLoadingProgress } from './GlobeLoader';

jest.mock('./CobeGlobe', () => () => <div data-testid="globe" />);

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('advances the simulated progress without ever completing', () => {
  expect(getLoadingProgress(0)).toBe(0);
  expect(getLoadingProgress(2000)).toBeGreaterThan(getLoadingProgress(500));
  expect(getLoadingProgress(60000)).toBeLessThan(1);
});

test('animates the ring around the globe and stops when unmounted', () => {
  jest.useFakeTimers();
  const context = { clearRect: jest.fn(), fillRect: jest.fn() };
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);

  const { unmount } = render(<GlobeLoader />);
  expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument();
  expect(screen.getByTestId('globe')).toBeInTheDocument();

  act(() => { jest.advanceTimersByTime(400); });
  expect(context.clearRect.mock.calls.length).toBeGreaterThan(1);
  expect(context.fillRect).toHaveBeenCalled();

  unmount();
  const frames = context.clearRect.mock.calls.length;
  act(() => { jest.advanceTimersByTime(400); });
  expect(context.clearRect).toHaveBeenCalledTimes(frames);
});
