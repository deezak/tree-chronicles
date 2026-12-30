import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import createGlobe from 'cobe';
import CobeGlobe from './CobeGlobe';

jest.mock('cobe', () => jest.fn());

test('switches the globe cursor during a drag and resets it on release or cancellation', () => {
  const width = jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  const frame = jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  const cancelFrame = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  createGlobe.mockReturnValue({ update: jest.fn(), destroy: jest.fn() });

  const { container, unmount } = render(<CobeGlobe />);
  const canvas = container.querySelector('canvas');

  expect(canvas).not.toHaveClass('is-grabbing');
  fireEvent.pointerDown(canvas);
  expect(canvas).toHaveClass('is-grabbing');
  fireEvent.pointerUp(window);
  expect(canvas).not.toHaveClass('is-grabbing');

  fireEvent.pointerDown(canvas);
  expect(canvas).toHaveClass('is-grabbing');
  fireEvent.pointerCancel(window);
  expect(canvas).not.toHaveClass('is-grabbing');

  unmount();
  width.mockRestore();
  frame.mockRestore();
  cancelFrame.mockRestore();
});
