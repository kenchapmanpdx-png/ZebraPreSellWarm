/* Keeps every pinned ScrollTrigger on the homepage measured in page order.
 * Why: pins are created by different components at different times (useGSAP runs in a
 * layout effect, others in useEffect). A pin created before the pin above it measures its
 * start without that pin's spacer and fires too early (seen: Vicious Cycle pinned 2.5
 * screens early). Fix: each pin gets refreshPriority by page order (higher = higher on the
 * page = measured first); after any pin is created, and whenever the page height changes
 * (accordions, fonts, images), sort and refresh once, debounced. A height check stops a
 * refresh from re-triggering itself. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const PIN_PRIORITY = { whyZebra: 30, viciousCycle: 20, inside: 10 } as const;

let timer: number | undefined;
let watching = false;
let lastHeight = 0;

function run() {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  lastHeight = document.documentElement.scrollHeight;
}

export function schedulePinRefresh(delay = 120) {
  if (typeof window === 'undefined') return;
  window.clearTimeout(timer);
  timer = window.setTimeout(run, delay);
  if (watching || typeof ResizeObserver === 'undefined') return;
  watching = true;
  const ro = new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastHeight) > 4) schedulePinRefresh(200);
  });
  ro.observe(document.body);
  document.fonts?.ready.then(() => schedulePinRefresh(50));
}
