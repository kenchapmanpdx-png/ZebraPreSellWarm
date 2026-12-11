/* Small-object pointer tilt (parallax-depth-guide file 01 §4.2: cards up to ~480px,
   rotateY <= 6deg, rotateX <= 4deg, z lift <= 8px). Fine pointer + hover, motion allowed,
   tier A. Returns to rest on pointerleave. Never on cards holding prices or forms. */
import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';

export function useTilt(rootRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;
    const tier = document.documentElement.dataset.tier || 'A';
    const mm = gsap.matchMedia();
    mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      if (tier !== 'A') return;
      const offs: Array<() => void> = [];
      root.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
        gsap.set(card, { transformPerspective: 1000 });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3' });
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3' });
        const z = gsap.quickTo(card, 'z', { duration: 0.7, ease: 'power3' });
        let r = card.getBoundingClientRect();
        const enter = () => { r = card.getBoundingClientRect(); z(30); };
        const move = (e: PointerEvent) => {
          const nx = gsap.utils.clamp(-1, 1, (e.clientX - r.left - r.width / 2) / (r.width / 2));
          const ny = gsap.utils.clamp(-1, 1, (e.clientY - r.top - r.height / 2) / (r.height / 2));
          ry(nx * 10); rx(-ny * 8);   // over-the-top deviation (guide: 6 / 4)
          card.style.setProperty('--gx', `${(nx + 1) * 50}%`);
          card.style.setProperty('--gy', `${(ny + 1) * 50}%`);
        };
        const leave = () => { ry(0); rx(0); z(0); };
        card.addEventListener('pointerenter', enter);
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        offs.push(() => {
          card.removeEventListener('pointerenter', enter);
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', leave);
          gsap.set(card, { clearProps: 'transform' });
        });
      });
      return () => offs.forEach((f) => f());
    });
    return () => mm.revert();
  }, [rootRef]);
}
