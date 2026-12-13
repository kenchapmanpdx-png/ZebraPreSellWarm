import { useCallback, useEffect, useRef, useState } from 'react';

const clamp = (n: number) => Math.max(0, Math.min(1, n));

// The extra height after a sticky frame is the actual scroll distance.
// Taps move to the corresponding reading position on the same track.
// No wheel interception, forced snapping, or timer advancing while reading.
export function usePassage(count: number) {
  const track = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const navigate = useRef<(part: number, fromHero?: boolean) => void>(() => {});
  useEffect(() => {
    const section = track.current!;
    const stage = section.firstElementChild as HTMLElement;
    const header = document.querySelector<HTMLElement>('.rt-nav')!;
    let frame = 0;
    let lastProgress = -1;
    let lastIndex = 0;
    let destination: number | null = null;
    let timeout = 0;
    let top = 0;
    let length = 0;
    const update = (part: number) => {
      if (part === lastIndex) return;
      lastIndex = part;
      setIndex(part);
    };
    const render = () => {
      frame = 0;
      if (!length) return;
      const rect = section.getBoundingClientRect();
      const progress = clamp((top - rect.top) / length);
      if (destination !== null) {
        if (Math.abs(destination - window.scrollY) > 2) return;
        destination = null;
      }
      if (progress === lastProgress) return;
      lastProgress = progress;
      // The chapters get equal reading time, including the endpoints.
      const part = Math.min(count - 1, Math.floor(progress * count));
      // Ignore a few pixels of trackpad jitter at a boundary.
      if (Math.abs(progress * count - lastIndex - 0.5) > 0.515) update(part);
      stage.style.setProperty('--journey', progress.toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const measure = () => {
      const height = stage.offsetHeight;
      // When text zoom makes the content taller than the viewport,
      // first scroll enough to expose its lower controls.
      top = Math.min(header.offsetHeight, window.innerHeight - height);
      length = section.offsetHeight - height;
      stage.style.setProperty('--pin', top + 'px');
      lastProgress = -1;
      queue();
    };
    const interrupt = () => {
      if (destination === null) return;
      destination = null;
      clearTimeout(timeout);
      lastProgress = -1;
      queue();
    };
    navigate.current = (part, fromHero) => {
      update(part);
      if (fromHero) section.focus({ preventScroll: true });
      if (!length) {
        if (fromHero) section.scrollIntoView({ behavior: 'instant' });
        return;
      }
      const progress = (part + 0.5) / count;
      const start = window.scrollY + section.getBoundingClientRect().top - top;
      const pinned = window.scrollY >= start - 1 && window.scrollY <= start + length + 1;
      destination = Math.round(start + length * progress);
      stage.style.setProperty('--journey', progress.toFixed(4));
      lastProgress = -1;
      clearTimeout(timeout);
      timeout = window.setTimeout(interrupt, 1500);
      window.scrollTo({ top: destination, behavior: pinned ? 'instant' : 'smooth' });
      queue();
    };
    const sizes = new ResizeObserver(measure);
    for (const element of [section, stage, header]) sizes.observe(element);
    const cancelEvents = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
    for (const event of cancelEvents) window.addEventListener(event, interrupt, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      sizes.disconnect();
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      for (const event of cancelEvents) window.removeEventListener(event, interrupt);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
    };
  }, [count]);
  const choose = useCallback(
    (part: number, fromHero = false) => navigate.current(part, fromHero),
    [],
  );
  return { track, index, choose };
}
