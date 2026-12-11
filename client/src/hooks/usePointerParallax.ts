/* PX-J1 pointer parallax (parallax-depth-guide file 05).
   Fine pointer + hover + motion allowed + tier A only. Pointer owns each plane's <img>;
   the CSS scroll timeline owns the [data-plane] wrapper (one writer per element, PX-R10).
   Planes move opposite the pointer; nearer planes move more (file 01 §4.2). */
import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';

const MAX: Record<string, number> = { far: 4, word: 8, atmo: 10, mid: 14, subject: 14, near: 32 };   // over-the-top deviation (guide cap: near 12px)

export function usePointerParallax(stageRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;
    const tier = document.documentElement.dataset.tier || 'A';
    const mm = gsap.matchMedia();
    mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
      if (tier !== 'A') return;
      const movers = Array.from(stage.querySelectorAll<HTMLElement>('[data-plane]')).map((p) => {
        const img = p.querySelector('img') || p.querySelector('.plx-word');
        const m = MAX[p.dataset.plane || ''] || 0;
        return {
          m,
          x: gsap.quickTo(img, 'x', { duration: 0.6, ease: 'power3' }),
          y: gsap.quickTo(img, 'y', { duration: 0.6, ease: 'power3' }),
        };
      });
      let rect = stage.getBoundingClientRect();
      const measure = () => { rect = stage.getBoundingClientRect(); };
      const move = (e: PointerEvent) => {
        const nx = gsap.utils.clamp(-1, 1, (e.clientX - rect.left - rect.width / 2) / (rect.width / 2));
        const ny = gsap.utils.clamp(-1, 1, (e.clientY - rect.top - rect.height / 2) / (rect.height / 2));
        movers.forEach((o) => { o.x(-nx * o.m); o.y(-ny * o.m * 0.5); });
      };
      const reset = () => movers.forEach((o) => { o.x(0); o.y(0); });
      window.addEventListener('resize', measure);
      window.addEventListener('scroll', measure, { passive: true });
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', reset);
      return () => {
        window.removeEventListener('resize', measure);
        window.removeEventListener('scroll', measure);
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerleave', reset);
        reset();
      };
    });
    return () => mm.revert();
  }, [stageRef]);
}
