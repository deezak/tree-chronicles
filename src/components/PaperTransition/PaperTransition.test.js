import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import PaperTransition from './PaperTransition';

jest.mock('ogl', () => ({
  Renderer: jest.fn(),
  Triangle: jest.fn(),
  Texture: jest.fn(),
  Program: jest.fn(),
  Mesh: jest.fn(),
}));

describe('PaperTransition', () => {
  let callbacks;
  let motion;
  let gl;
  let context;

  const flushFrame = time => {
    const [id, callback] = callbacks.entries().next().value;
    callbacks.delete(id);
    callback(time);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    Renderer.mockImplementation(() => ({
      width: 0, height: 0, setSize: jest.fn(), render: jest.fn(),
    }));
    Triangle.mockImplementation(() => ({ remove: jest.fn() }));
    Texture.mockImplementation(() => ({ texture: {} }));
    Program.mockImplementation((gl, options) => ({
      ...options, program: {}, vertexShader: {}, fragmentShader: {}, remove: jest.fn(),
    }));
    Mesh.mockImplementation(() => ({}));
    callbacks = new Map();
    let nextFrame = 0;
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      callbacks.set(++nextFrame, callback);
      return nextFrame;
    });
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => callbacks.delete(id));
    motion = { matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() };
    window.matchMedia = jest.fn(() => motion);
    gl = {
      LINK_STATUS: 1,
      LINEAR: 2,
      REPEAT: 3,
      getProgramParameter: jest.fn(() => true),
      isContextLost: jest.fn(() => false),
      getExtension: jest.fn(() => null),
      deleteTexture: jest.fn(),
      deleteShader: jest.fn(),
    };
    context = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('animates active scroll progress in both directions and cleans up', () => {
    const { container, unmount } = render(<PaperTransition />);
    const stage = container.firstChild;
    let top = -window.innerHeight * 0.3;
    stage.getBoundingClientRect = () => ({ top, height: window.innerHeight * 2 });
    flushFrame(1000);

    const canvas = stage.querySelector('canvas');
    const uniforms = Program.mock.results[0].value.uniforms;
    const noiseTextureOptions = Texture.mock.calls[0][1];
    expect(stage).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).not.toBeNull();
    expect(noiseTextureOptions.width).toBe(256);
    expect(noiseTextureOptions.height).toBe(256);
    expect(noiseTextureOptions.minFilter).toBe(gl.LINEAR);
    expect(noiseTextureOptions.magFilter).toBe(gl.LINEAR);
    expect(noiseTextureOptions.wrapS).toBe(gl.REPEAT);
    expect(noiseTextureOptions.wrapT).toBe(gl.REPEAT);
    expect(uniforms.uTime.value).toBe(1);
    const forward = uniforms.uProgress.value;
    top = -window.innerHeight * 0.6;
    flushFrame(2000);
    expect(uniforms.uProgress.value).toBeGreaterThan(forward);
    top = -window.innerHeight * 0.3;
    flushFrame(3000);
    expect(uniforms.uProgress.value).toBeCloseTo(forward);
    expect(uniforms.uTime.value).toBe(3);

    unmount();
    expect(gl.deleteTexture).toHaveBeenCalled();
    expect(gl.deleteShader).toHaveBeenCalledTimes(2);
    expect(callbacks.size).toBe(0);
  });

  test('leaves live content unobscured when WebGL is unavailable or lost', () => {
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    context.mockReturnValueOnce(null);
    const first = render(<PaperTransition />);
    first.container.firstChild.getBoundingClientRect = () => ({ top: -100, height: window.innerHeight * 2 });
    flushFrame(0);
    expect(first.container.querySelector('canvas')).toBeNull();
    expect(warning).toHaveBeenCalled();
    first.unmount();

    const second = render(<PaperTransition />);
    second.container.firstChild.getBoundingClientRect = () => ({ top: -100, height: window.innerHeight * 2 });
    flushFrame(0);
    const canvas = second.container.querySelector('canvas');
    gl.isContextLost.mockReturnValue(true);
    fireEvent(canvas, new Event('webglcontextlost'));
    expect(second.container.querySelector('canvas')).toBeNull();
    expect(callbacks.size).toBe(0);
    second.unmount();
  });

  test('does not initialize WebGL when reduced motion is requested', () => {
    motion.matches = true;
    const { unmount } = render(<PaperTransition />);
    flushFrame(0);
    expect(context).not.toHaveBeenCalled();
    expect(Renderer).not.toHaveBeenCalled();
    unmount();
  });

  test('uses the destination background while active and restores it on context loss', () => {
    let image;
    const OriginalImage = window.Image;
    window.Image = class {
      constructor() {
        image = this;
        this.naturalWidth = 500;
        this.naturalHeight = 1000;
      }
    };
    const drawImage = jest.fn();
    gl.getParameter = jest.fn(() => 2048);
    context.mockImplementation(type => type === '2d' ? { drawImage } : gl);
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { container, unmount } = render(
      <>
        <PaperTransition backgroundImage="paper.jpg" targetId="blog-test" />
        <section id="blog-test">Blog</section>
      </>
    );
    const stage = container.firstChild;
    const target = container.querySelector('#blog-test');
    let top = -window.innerHeight * 0.4;
    stage.getBoundingClientRect = () => ({ top, height: window.innerHeight * 2 });
    target.getBoundingClientRect = () => ({
      left: 0, top: 100, width: window.innerWidth, height: window.innerHeight * 2,
    });
    flushFrame(0);
    expect(target).not.toHaveClass('paper-transition-active');
    image.onload();
    flushFrame(1000);
    const uniforms = Program.mock.results[0].value.uniforms;
    expect(drawImage).toHaveBeenCalled();
    expect(uniforms.uTexturedPaper.value).toBe(1);
    expect(uniforms.uOpacity.value).toBe(1);
    expect(target).toHaveClass('paper-transition-active');

    top = -window.innerHeight;
    flushFrame(2000);
    expect(target).not.toHaveClass('paper-transition-active');
    fireEvent.scroll(window);
    top = -window.innerHeight * 0.4;
    flushFrame(3000);
    expect(target).toHaveClass('paper-transition-active');
    gl.isContextLost.mockReturnValue(true);
    fireEvent(stage.querySelector('canvas'), new Event('webglcontextlost'));
    expect(target).not.toHaveClass('paper-transition-active');
    expect(warning).toHaveBeenCalled();
    unmount();
    window.Image = OriginalImage;
  });

  test('keeps the map above its matching dark paper until the transition ends', () => {
    const { container, unmount } = render(
      <>
        <PaperTransition backgroundColor={[23, 21, 15]} targetId="map-test" />
        <section id="map-test"><button type="button">Globe marker</button></section>
      </>
    );
    const stage = container.firstChild;
    const target = container.querySelector('#map-test');
    let top = -window.innerHeight * 0.5;
    stage.getBoundingClientRect = () => ({ top, height: window.innerHeight * 2 });
    flushFrame(1000);
    const uniforms = Program.mock.results[0].value.uniforms;
    expect(uniforms.uSolidPaper.value).toBe(1);
    expect(uniforms.uPaperColor.value).toEqual([23 / 255, 21 / 255, 15 / 255]);
    expect(uniforms.uOpacity.value).toBe(1);
    expect(target).toHaveClass('paper-transition-active');
    top = -window.innerHeight;
    flushFrame(2000);
    expect(target).not.toHaveClass('paper-transition-active');
    fireEvent.scroll(window);
    top = -window.innerHeight * 0.5;
    flushFrame(3000);
    expect(target).toHaveClass('paper-transition-active');
    unmount();
    expect(target).not.toHaveClass('paper-transition-active');
  });
});
