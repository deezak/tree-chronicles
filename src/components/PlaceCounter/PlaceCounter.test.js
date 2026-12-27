import React from 'react';
import { act, render } from '@testing-library/react';
import { animate } from 'motion/react';
import PlaceCounter from './PlaceCounter';

jest.mock('motion/react', () => ({
  animate: jest.fn(),
  cubicBezier: () => value => value,
  useInView: () => true,
}));

test('counts when fully visible and replays only after leaving the viewport', () => {
  let notify;
  const disconnect = jest.fn();
  const observe = jest.fn();
  const originalObserver = global.IntersectionObserver;
  global.IntersectionObserver = jest.fn(callback => {
    notify = callback;
    return { observe, disconnect };
  });
  animate.mockImplementation((from, to, options) => {
    options.onUpdate(to);
    options.onComplete();
    return { stop: jest.fn() };
  });

  try {
    const { container, rerender, unmount } = render(
      <PlaceCounter countryCount={5} cityCount={12} loading />
    );
    const counter = container.querySelector('.place');
    const updateVisibility = ratio => act(() => notify([{
      target: counter, isIntersecting: ratio > 0, intersectionRatio: ratio,
    }]));

    expect(observe).toHaveBeenCalledWith(counter);
    expect(global.IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), { threshold: [0, 1] });
    updateVisibility(0.5);
    expect(animate).not.toHaveBeenCalled();
    updateVisibility(1);
    expect(animate).not.toHaveBeenCalled();

    rerender(<PlaceCounter countryCount={5} cityCount={12} loading={false} />);
    expect(animate).toHaveBeenCalledTimes(3);
    expect(counter).toHaveTextContent('453');

    updateVisibility(0.5);
    updateVisibility(1);
    expect(animate).toHaveBeenCalledTimes(3);
    updateVisibility(0);
    updateVisibility(0.5);
    expect(animate).toHaveBeenCalledTimes(3);
    updateVisibility(1);
    expect(animate).toHaveBeenCalledTimes(6);
    expect(counter).toHaveTextContent('453');

    unmount();
    expect(disconnect).toHaveBeenCalled();
  } finally {
    global.IntersectionObserver = originalObserver;
    jest.clearAllMocks();
  }
});
