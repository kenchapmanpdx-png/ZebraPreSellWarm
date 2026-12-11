/* client/src/components/InsideScene.tsx
 *
 * "What's inside": PX-J3 product parts + PX-J7 depth-field cloud (parallax-depth-guide file 05).
 * Pinned 250% (over-the-top deviation; playbook cap 150-200%). The cap lifts off the AM bottle,
 * capsules and all 26 ingredient names burst out into a cloud at depth: far items small and soft,
 * near items large and sharp. Pointer moves each item by its depth.
 * Rest frame (reduced motion, tier B/C, no JS) = the burst already open, items in place, no blur.
 */
import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PIN_PRIORITY, schedulePinRefresh } from '@/lib/pinRefresh';

const NAMES = [
  'PEA', 'Magnesium bisglycinate', 'Pine bark extract', 'Nicotinamide riboside', 'Taurine', 'Vitamin C',
  'Vitamin D3', 'Vitamin K2', 'Benfotiamine', 'P5P', 'L-theanine', 'Zinc carnosine', 'Pantothenic acid',
  'Biotin', 'Boron glycinate', 'Molybdenum glycinate', 'Copper bisglycinate', 'Manganese bisglycinate',
  'Selenomethionine', 'Methylfolate', 'Methylcobalamin', 'Grape seed extract', 'Quercefit quercetin',
  'Chlorogenic acid', 'Niacinamide', 'R5P',
];

type Item = { kind: 'chip' | 'pill'; label?: string; x: number; y: number; z: number; r: number; xm?: number; ym?: number };

function makeItems(): Item[] {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const items: Item[] = [];
  const place = (kind: Item['kind'], label?: string) => {
    // spread across the width; keep the bottle lane (|x| < 13vw) clear; chips keep apart so names stay legible
    let best: { x: number; y: number } | null = null;
    for (let t = 0; t < 80; t++) {
      const lane = kind === 'chip' ? 21 : 12;      // chips are wide: keep their centres further from the bottle
      let x = (rnd() * 2 - 1) * 42;
      if (Math.abs(x) < lane) x = Math.sign(x || 1) * (lane + rnd() * (42 - lane));
      const y = -8 + rnd() * 36;
      const clash = kind === 'chip' && items.some((o) => o.kind === 'chip' && Math.abs(o.x - x) < 17 && Math.abs(o.y - y) < 7);
      best = { x, y };
      if (!clash) break;
    }
    items.push({ kind, label, x: best!.x, y: best!.y, z: rnd(), r: (rnd() - 0.5) * 70 });
  };
  // chips: fixed staggered slots, two columns each side of the bottle, so no name covers another
  const slots: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < 7; r++) for (const side of [-1, 1]) for (const c of [0, 1]) {
    slots.push({ x: side * (c ? 39 : 24), y: -7 + r * 6 + (c ? 3 : 0) });
  }
  NAMES.forEach((n, i) => {
    const sl = slots[i];
    // phones show every other item: one column each side, outside the bottle
    const k = i >> 1;
    items.push({ kind: 'chip', label: n, x: sl.x + (rnd() - 0.5) * 2, y: sl.y + (rnd() - 0.5) * 1.2, z: rnd(), r: (rnd() - 0.5) * 70,
      xm: (k % 2 ? 1 : -1) * 32, ym: -8 + (k >> 1) * 6.4 });
  });
  for (let i = 0; i < 18; i++) place('pill');
  return items;
}

export default function InsideScene() {
  const stageRef = useRef<HTMLDivElement>(null);
  const items = useMemo(makeItems, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    const tier = document.documentElement.dataset.tier || 'A';
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (tier !== 'A') return;
      const wide = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
      const els = Array.from(stage.querySelectorAll<HTMLElement>('.item')).filter((el) => el.offsetParent !== null);
      const cap = stage.querySelector('.cap-box');

      const body = stage.querySelector('.body-img');
      // the cap must rise straight up until its rim clears the top of the glass neck
      // (rim at bottle row 30, cap bottom at row 120; +20 rows of air) before it may tilt
      const bodyH = () => (stage.querySelector<HTMLElement>('.body-img')?.offsetHeight ?? 0);
      const clearPx = () => bodyH() * 0.11;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top top', end: '+=250%', pin: true, scrub: 1, invalidateOnRefresh: true, refreshPriority: PIN_PRIORITY.inside },   // scrub smoothing: glides between wheel steps
        defaults: { ease: 'none' },
      });
      els.forEach((el, i) => {
        const z = Number(el.dataset.z);
        tl.from(el, {
          xPercent: -50, yPercent: -50, x: 0, y: () => stage.offsetHeight * 0.08, scale: 0.05, rotation: 0, opacity: 0,
          ...(wide && el.querySelector('img') ? { filter: 'blur(0px)' } : {}),
          duration: 0.45,
        }, 0.3 + (i % 10) * 0.012);
        // depth drift after the burst: near items travel further (J7 speed ladder)
        const chip = !el.querySelector('img');      // chips drift together so they never slide into each other
        tl.to(el, { y: `-=${(chip ? 40 : 20 + z * 110) * (wide ? 1 : 0.4)}`, duration: 0.4 }, 0.75);
      });
      tl.to(body, { y: () => -stage.offsetHeight * 0.06, duration: 0.4 }, 0.75);

      schedulePinRefresh();

      // Lid: 48 pre-rendered frames of a real 3D cap (one sprite sheet), drawn on a 2D canvas.
      // No WebGL needed, so it looks the same everywhere. Frame 0 (closed, upright) is also the
      // static image shown until the sheet loads and in the rest frame.
      const FRAMES = 64, COLS = 8, F = 400;
      const cv = stage.querySelector<HTMLCanvasElement>('.cap-canvas');
      const rest = stage.querySelector<HTMLElement>('.cap-rest');
      const ctx = cv?.getContext('2d') ?? null;
      const sheet = new Image();
      let lastF = -1;
      const blit = (i: number) => ctx!.drawImage(sheet, (i % COLS) * F, Math.floor(i / COLS) * F, F, F, 0, 0, F, F);
      // fractional frames: neighbouring frames are cross-faded, so the turn has no visible steps
      const draw = (f: number) => {
        if (!ctx || !sheet.complete || !sheet.naturalWidth) return;
        f = Math.max(0, Math.min(FRAMES - 1, f));
        if (Math.abs(f - lastF) < 0.004) return;
        lastF = f;
        const i = Math.floor(f), frac = f - i;
        ctx.globalAlpha = 1; ctx.clearRect(0, 0, F, F); blit(i);
        if (frac > 0.01 && i + 1 < FRAMES) { ctx.globalAlpha = frac; blit(i + 1); ctx.globalAlpha = 1; }
      };
      // One continuous path from closed to the final position (no stops between phases):
      // rise straight off the neck, then arc up and away while turning, then a slow drift.
      const ss = (a: number, b: number, t: number) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); };
      const T0 = 0.08, T1 = 1.15;
      const path = { p: 0 };
      const place = () => {
        const t = T0 + path.p * (T1 - T0);
        const H = stage.offsetHeight, W = stage.offsetWidth;
        const rise = ss(0.08, 0.34, t), away = ss(0.19, 0.66, t), drift = ss(0.5, 1.15, t);
        const y = clearPx() * rise + (H * (wide ? 0.2 : 0.16) - clearPx()) * away + H * 0.03 * drift;
        const x = W * (wide ? 0.07 : 0.05) * away;
        gsap.set(cap, { x, y: -y, force3D: true });
        draw((FRAMES - 1) * ss(0.27, 0.68, t));
      };
      sheet.onload = () => { lastF = -1; place(); if (rest) rest.style.visibility = 'hidden'; };
      sheet.src = '/images/plx/cap-frames.webp';
      tl.to(path, { p: 1, duration: T1 - T0, ease: 'none', onUpdate: place }, T0);
      const cleanupCap = () => { sheet.onload = null; if (rest) rest.style.visibility = ''; };

      // pointer by depth (over-the-top: third embodiment effect)
      if (!wide) return cleanupCap;
      const movers = els.map((el) => {
        const z = Number(el.dataset.z);
        const inner = el.firstElementChild as HTMLElement;
        return { m: 6 + z * 34, x: gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'power3' }) };
      });
      const move = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        movers.forEach((o) => { o.x(-nx * 2 * o.m); o.y(-ny * o.m); });
      };
      stage.addEventListener('pointermove', move);
      return () => { stage.removeEventListener('pointermove', move); cleanupCap(); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="inside" aria-labelledby="inside-h2">
      <div className="stage" ref={stageRef} data-plx-pinned>
        <div className="copy-top">
          <span className="inline-block text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-[#E8A985] mb-4">What's inside</span>
          <h2 id="inside-h2" data-plx-guard className="font-serif font-bold text-[#F4F2ED] text-4xl md:text-6xl leading-tight">
            26 actives. <span className="italic text-[#EDB696] font-normal">Nothing hidden.</span>
          </h2>
          <p className="mt-4 text-sm md:text-base text-[#F4F2ED]/80 max-w-xl mx-auto">
            Every form and dose is on the label and on its own ingredient page. No proprietary blends.
          </p>
        </div>

        <div className="cloud" aria-hidden="true">
          {items.map((it, i) => {
            const z = it.z;
            const scale = it.kind === 'chip' ? 0.82 + z * 0.38 : 0.55 + z * 0.75;
            const blur = it.kind === 'chip' ? 0 : (1 - z) * 3.2;
            const style = {
              ['--xd' as string]: `${it.x}vw`, ['--yd' as string]: `${it.y}vh`,
              ['--xm' as string]: `${it.xm ?? it.x}vw`, ['--ym' as string]: `${it.ym ?? it.y}vh`,
              transform: `translate(-50%, -50%) translate(var(--x), var(--y)) scale(${scale}) rotate(${it.kind === 'pill' ? it.r : it.r * 0.08}deg)`,
              zIndex: it.kind === 'chip' ? 20 + Math.round(z * 10) : Math.round(z * 10),   // names always in front of capsules
              opacity: it.kind === 'chip' ? 0.78 + z * 0.22 : 0.5 + z * 0.5,
              filter: `blur(${blur.toFixed(2)}px)`,
            } as React.CSSProperties;
            return (
              <div key={i} className={`item${i % 2 ? " item-odd" : ""}`} data-z={z.toFixed(3)} style={style}>
                {it.kind === 'chip'
                  ? <span className="chip inline-block">{it.label}</span>
                  : <img src={`/images/plx/capsule-${i % 3 ? "p1" : "p2"}.webp`} alt="" width={320} height={i % 3 ? 237 : 280} className="block w-[92px] h-auto drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]" />}
              </div>
            );
          })}
        </div>

        <div className="absolute inset-x-0 bottom-[-4vh] z-[3] flex justify-center pointer-events-none bottle-wrap" role="img" aria-label="ZebraThrive AM capsules bottle with its cap lifting off">
          <img className="body-img block w-auto" style={{ height: "var(--bh)" }} src="/images/plx/am-body-v3.webp" alt="" width={530} height={1000} loading="lazy" />
        </div>
        {/* Lid: frame box is 0.44 x bottle height, centred on the cap (cap bottom on the neck bead) */}
        <div className="cap-box" aria-hidden="true">
          <img className="cap-rest" src="/images/plx/cap-rest.webp" alt="" width={400} height={400} loading="lazy" />
          <canvas className="cap-canvas" width={400} height={400} />
        </div>

      </div>
    </section>
  );
}
