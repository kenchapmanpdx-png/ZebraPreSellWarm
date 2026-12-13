import { useEffect, useRef } from 'react';

// The underline and reflection share a single, interruptible entrance.
export default function Daylight() {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = light.current!.closest<HTMLElement>('.rt-intro')!;
    if (window.scrollY > 0) return;
    const stop = () => {
      scene.removeAttribute('data-opening');
      window.removeEventListener('scroll', stop);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
    };
    scene.setAttribute('data-opening', '');
    window.addEventListener('scroll', stop, { passive: true });
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('keydown', stop);
    const timeout = window.setTimeout(stop, 1300);
    return () => {
      clearTimeout(timeout);
      stop();
    };
  }, []);
  useEffect(() => {
    const still = light.current!.parentElement!;
    const scene = still.closest<HTMLElement>('.rt-intro')!;
    const fine = matchMedia('(pointer:fine)');
    const follow = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== 'mouse' || !still.closest('[data-motion]')) return;
      still.style.setProperty('--light-x', (e.clientX / innerWidth - 0.5) * 48 + 'px');
      still.style.setProperty('--light-y', (e.clientY / innerHeight - 0.5) * 26 + 'px');
    };
    const reset = () => {
      still.style.removeProperty('--light-x');
      still.style.removeProperty('--light-y');
    };
    scene.addEventListener('pointermove', follow, { passive: true });
    scene.addEventListener('pointerleave', reset);
    return () => {
      scene.removeEventListener('pointermove', follow);
      scene.removeEventListener('pointerleave', reset);
    };
  }, []);
  return (
    <>
      <div ref={light} className="rt-sunlight" aria-hidden="true" />
      <svg className="rt-canopy" viewBox="0 0 650 460" aria-hidden="true" fill="currentColor">
        <defs>
          <g id="morning-sprig">
            <path d="M-8 2Q80 -4 227 40Q72 1 -8 5M39 5Q75 -64 124 -53Q104 -16 39 5M81 10Q143 7 165 78Q120 65 81 10M133 19Q175 -23 234 -11Q195 21 133 19M166 28Q259 22 307 78Q240 78 166 28" />
          </g>
        </defs>
        <use href="#morning-sprig" transform="translate(685,137) rotate(121) scale(1.34)" />
        <use href="#morning-sprig" transform="translate(367,-9) rotate(152) scale(.93)" />
        <use href="#morning-sprig" transform="translate(616,-47) rotate(128) scale(1.42)" />
      </svg>
    </>
  );
}
