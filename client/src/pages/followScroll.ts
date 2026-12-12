// Keep the signature scroll interactions on engines without native CSS view
// timelines. Read geometry together and only write for scenes on screen.
export function followScroll(page: HTMLElement) {
  if (CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const stages = Array.from(
    page.querySelectorAll<HTMLElement>('.rt-formula,.rt-story figure,.rt-herd,.rt-reserve'),
  );
  let frame = 0;
  const draw = () => {
    frame = 0;
    const height = window.innerHeight;
    const bounds = stages.map((stage) => stage.getBoundingClientRect());
    bounds.forEach(({ height: h, top }, i) => {
      if (top > height || top + h < 0) return;
      const stage = stages[i];
      const entry = clamp((height - top) / Math.min(h, height));
      const pass = clamp((height - top) / (height + h));
      stage.style.setProperty('--entry', entry.toFixed(4));
      stage.style.setProperty('--pass', pass.toFixed(4));
    });
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const sizes = new ResizeObserver(queue);
  sizes.observe(page);
  page.setAttribute('data-follow', '');
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  draw();
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    page.removeAttribute('data-follow');
    for (const stage of stages) {
      stage.style.removeProperty('--entry');
      stage.style.removeProperty('--pass');
    }
  };
}
