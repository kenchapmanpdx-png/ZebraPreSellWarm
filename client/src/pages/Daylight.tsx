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
  return <div ref={light} className="rt-sunlight" aria-hidden="true" />;
}
