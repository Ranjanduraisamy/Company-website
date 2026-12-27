import { useEffect } from 'react';

// Magnetic pull on buttons and 3D tilt on cards, for mouse and trackpad only.
export default function usePointerEffects() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    let active = null;
    const reset = () => { if (active) active.style.translate = active.style.transform = ''; active = null; };
    const move = (e) => {
      const el = e.target.closest?.('.btn, .tilt');
      if (el !== active) reset();
      if (!el) return;
      active = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      if (el.classList.contains('tilt')) el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
      else el.style.translate = `${x * 8}px ${y * 6}px`;
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', reset); reset(); };
  }, []);
}
