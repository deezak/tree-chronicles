import React, { useEffect, useRef } from 'react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { createSceneNoise } from './sceneNoise';
import { fragment, getCoverBounds, getPaperPhase, getTransitionProgress, vertex } from './paperShader';
import './PaperTransition.css';

const PaperTransition = ({ backgroundImage, backgroundColor, targetId }) => {
  const rootRef = useRef(null);
  const canvasHostRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const host = canvasHostRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let resources = null;
    let failed = false;
    let image = null;
    let disposed = false;
    const target = targetId ? document.getElementById(targetId) : null;

    const dispose = () => {
      if (target) target.classList.remove('paper-transition-active');
      if (!resources) return;
      const { gl, canvas, geometry, program, texture, paperTexture, onLost } = resources;
      resources = null;
      canvas.removeEventListener('webglcontextlost', onLost);
      if (!gl.isContextLost()) {
        geometry.remove();
        gl.deleteShader(program.vertexShader);
        gl.deleteShader(program.fragmentShader);
        program.remove();
        gl.deleteTexture(texture.texture);
        if (paperTexture) gl.deleteTexture(paperTexture.texture);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      canvas.remove();
    };

    const init = () => {
      const canvas = document.createElement('canvas');
      let gl;
      let geometry;
      let program;
      let texture;
      let paperTexture;
      try {
        gl = canvas.getContext('webgl2', {
          alpha: true, antialias: false, depth: false, premultipliedAlpha: false,
        });
        if (!gl) throw new Error('WebGL is unavailable');
        const renderer = new Renderer({
          canvas, webgl: 2, alpha: true, depth: false, antialias: false,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        });
        geometry = new Triangle(gl);
        const noise = createSceneNoise();
        texture = new Texture(gl, {
          image: noise.data, width: noise.width, height: noise.height,
          generateMipmaps: false, flipY: false,
          minFilter: gl.LINEAR, magFilter: gl.LINEAR,
          wrapS: gl.REPEAT, wrapT: gl.REPEAT,
        });
        if (image) {
          const maxSize = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
          const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
          const source = document.createElement('canvas');
          source.width = Math.max(1, Math.round(image.naturalWidth * scale));
          source.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = source.getContext('2d');
          if (!context) throw new Error('Unable to prepare paper background texture');
          context.drawImage(image, 0, 0, source.width, source.height);
          paperTexture = new Texture(gl, {
            image: source, generateMipmaps: false, flipY: true,
            minFilter: gl.LINEAR, magFilter: gl.LINEAR,
          });
        }
        const uniforms = {
          tNoise: { value: texture },
          tPaper: { value: paperTexture || texture },
          uResolution: { value: [1, 1] },
          uPaperBounds: { value: [0, 0, 1, 1] },
          uTexturedPaper: { value: paperTexture ? 1 : 0 },
          uSolidPaper: { value: backgroundColor ? 1 : 0 },
          uPaperColor: { value: backgroundColor ? backgroundColor.map(channel => channel / 255) : [0, 0, 0] },
          uProgress: { value: 0 },
          uOpacity: { value: 0 },
          uTime: { value: 0 },
        };
        program = new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false });
        if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
          throw new Error('Paper transition shader failed to link');
        }
        const mesh = new Mesh(gl, { geometry, program });
        const onLost = () => {
          console.warn('Paper transition WebGL context lost; showing the page without the effect.');
          failed = true;
          dispose();
          window.cancelAnimationFrame(frame);
          frame = 0;
        };
        canvas.addEventListener('webglcontextlost', onLost);
        host.appendChild(canvas);
        resources = { renderer, gl, canvas, geometry, program, texture, paperTexture, mesh, uniforms, onLost };
        return resources;
      } catch (error) {
        console.warn('Paper transition WebGL unavailable; showing the page without the effect.', error);
        if (gl && !gl.isContextLost()) {
          if (geometry) geometry.remove();
          if (program) {
            gl.deleteShader(program.vertexShader);
            gl.deleteShader(program.fragmentShader);
            program.remove();
          }
          if (texture) gl.deleteTexture(texture.texture);
          if (paperTexture) gl.deleteTexture(paperTexture.texture);
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
        failed = true;
        return null;
      }
    };

    const render = time => {
      frame = 0;
      if (motion.matches || failed) {
        dispose();
        return;
      }
      const rect = root.getBoundingClientRect();
      const progress = getTransitionProgress(rect.top, rect.height, window.innerHeight);
      if (rect.top >= 0 || progress >= 1) {
        dispose();
        return;
      }
      if (backgroundImage && (!image || !target)) return;
      const current = resources || init();
      if (!current) return;
      const { renderer, canvas, uniforms, mesh } = current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (renderer.width !== width || renderer.height !== height || renderer.dpr !== dpr) {
        renderer.dpr = dpr;
        renderer.setSize(width, height);
      }
      const phase = getPaperPhase(progress);
      uniforms.uResolution.value = [canvas.width, canvas.height];
      uniforms.uProgress.value = phase.rise;
      uniforms.uOpacity.value = target ? 1 : phase.opacity;
      uniforms.uTime.value = time / 1000;
      if (image && target) {
        uniforms.uPaperBounds.value = getCoverBounds(
          target.getBoundingClientRect(), image.naturalWidth, image.naturalHeight, width, height
        );
      }
      renderer.render({ scene: mesh });
      if (target) target.classList.add('paper-transition-active');
      frame = window.requestAnimationFrame(render);
    };

    const wake = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };
    const onMotionChange = () => {
      if (motion.matches) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        dispose();
      } else {
        wake();
      }
    };
    let background;
    if (backgroundImage) {
      background = new Image();
      background.onload = () => {
        if (disposed) return;
        image = background;
        wake();
      };
      background.onerror = () => {
        console.warn('Paper transition background unavailable; showing the page without the effect.');
        failed = true;
        dispose();
      };
      background.src = backgroundImage;
    }
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
    else motion.addListener(onMotionChange);
    wake();
    return () => {
      disposed = true;
      if (background) {
        background.onload = null;
        background.onerror = null;
      }
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      if (motion.removeEventListener) motion.removeEventListener('change', onMotionChange);
      else motion.removeListener(onMotionChange);
      dispose();
    };
  }, [backgroundColor, backgroundImage, targetId]);

  return (
    <div ref={rootRef} className="paper-transition" aria-hidden="true">
      <div ref={canvasHostRef} className="paper-transition-pin" />
    </div>
  );
};

export default PaperTransition;
