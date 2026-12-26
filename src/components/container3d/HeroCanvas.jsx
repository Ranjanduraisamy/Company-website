import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildContainer, H, L, W } from './model';
import { createStudio, frameObject } from './studio';

// Door end and long side. Renders only when the view actually changes.
export const HERO_YAW = -0.92;

export default function HeroCanvas({ onReady }) {
  const canvas = useRef(null);
  useEffect(() => {
    let cleanup = () => {}, cancelled = false;
    document.fonts.load('700 100px "Space Grotesk Variable"').finally(() => {
      if (cancelled) return;
      const el = canvas.current, host = el.parentElement;
      let studio;
      try {
        studio = createStudio(el, { pixelRatio: Math.min(window.devicePixelRatio, 1.75) });
      } catch {
        return; // no WebGL: the poster image stays visible
      }
      const { renderer, scene, addFloor, dispose } = studio;
      const { root } = buildContainer();
      root.rotation.y = HERO_YAW;
      scene.add(root);
      addFloor(-H / 2 - 0.004, L, W).rotation.z = HERO_YAW;

      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
      const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
      let frame = 0, visible = true;
      const draw = () => {
        frame = 0;
        eased.x += (pointer.x - eased.x) * 0.08;
        eased.y += (pointer.y - eased.y) * 0.08;
        frameObject(camera, root, [eased.x * 0.11, 0.2 - eased.y * 0.05, 1], 1.07);
        renderer.render(scene, camera);
        if (visible && Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) > 0.002) request();
      };
      const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        draw();
        onReady?.();
      };
      const move = (e) => {
        if (!visible) return;
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        request();
      };
      const parallax = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
      if (parallax) window.addEventListener('pointermove', move, { passive: true });
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(host);
      cleanup = () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); dispose(); };
    });
    return () => { cancelled = true; cleanup(); };
  }, [onReady]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
