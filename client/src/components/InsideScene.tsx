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
import { createCap3D, type CapState } from './Cap3D';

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
      const cap = stage.querySelector('.cap-group');

      const body = stage.querySelector('.body-img');
      // the cap must rise straight up until its rim clears the top of the glass neck
      // (neck runs from bottle row 5 to the collar at row 160; +25 rows of air) before it may tilt
      const bodyH = () => (stage.querySelector<HTMLElement>('.body-img')?.offsetHeight ?? 0);
      const clearPx = () => bodyH() * 0.185;
      const clearLift = () => clearPx() / Math.max(1, stage.offsetHeight);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top top', end: '+=250%', pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: PIN_PRIORITY.inside },   // scrub smoothing: glides between wheel steps
        defaults: { ease: 'none' },
      });
      // unscrew (small twist), lift, and turn: closed side view hands over to the tilted render mid-air
      tl.fromTo(cap, { y: 0, x: 0, rotation: 0 }, { keyframes: [
          { x: -3, rotation: -3, duration: 0.04 },          // unscrew twist
          { x: 3, rotation: 2, duration: 0.04 },
          { x: 0, rotation: 0, duration: 0.03 },
          { y: () => -clearPx(), duration: 0.12, ease: 'power1.inOut' },                       // straight up off the neck
          { y: () => -stage.offsetHeight * (wide ? 0.2 : 0.16), x: () => stage.offsetWidth * (wide ? 0.07 : 0.05), rotation: -16, duration: 0.18, ease: 'power2.out' },
        ] }, 0.1)
;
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
      tl.to(body, { y: () => -stage.offsetHeight * 0.06, duration: 0.4 }, 0.75)
        .to(cap, { y: () => -stage.offsetHeight * (wide ? 0.23 : 0.18), duration: 0.4 }, 0.75);

      schedulePinRefresh();

      // Real 3D cap (three.js, loaded on demand). The flat cap above stays as the fallback
      // until it is ready, and for no-WebGL, tier B/C, reduced motion and no JS.
      const capState: CapState = { spin: 0, lift: 0, dx: 0, tilt: 0, roll: 0 };
      let cap3d: Awaited<ReturnType<typeof createCap3D>> | null = null;
      let disposed = false;
      tl.to(capState, { spin: Math.PI * 1.4, lift: () => clearLift() * 0.06, duration: 0.11, ease: 'sine.inOut' }, 0.1)   // unscrew: rises one thread pitch
        .to(capState, { spin: Math.PI * 1.6, lift: clearLift, duration: 0.12, ease: 'power1.inOut' }, 0.21)                 // straight up until the rim clears the neck
        .to(capState, { spin: Math.PI * 1.9, lift: wide ? 0.2 : 0.16, dx: wide ? 0.07 : 0.05, tilt: -0.62, roll: 0.28, duration: 0.18, ease: 'power2.out' }, 0.33)   // then tilt, underside to viewer
        .to(capState, { lift: wide ? 0.23 : 0.18, duration: 0.4 }, 0.75);
      // the glass neck is taller than the cap: keep the neck above the cap's top hidden until the
      // cap has risen past it (cap top sits 80 bottle-rows above the collar; rows are 1/1000 of --bh)
      const bodyEl = stage.querySelector<HTMLElement>('.body-img');
      const syncNeck = () => {
        if (!bodyEl) return;
        const liftRows = (capState.lift * stage.offsetHeight) / Math.max(1, bodyEl.offsetHeight) * 1000;
        bodyEl.style.setProperty('--neck', String(Math.max(0, 80 - liftRows) / 10));
      };
      syncNeck();
      tl.eventCallback('onUpdate', () => { syncNeck(); cap3d?.render(capState); });
      const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
      const bodyImg = stage.querySelector<HTMLImageElement>('.body-img');
      if (webgl && bodyImg) {
        const start = () => createCap3D(stage, bodyImg).then((c) => {
          if (disposed) { c.dispose(); return; }
          cap3d = c;
          const flat = stage.querySelector<HTMLElement>('.cap-closed');
          if (flat) flat.style.visibility = 'hidden';
          c.render(capState);
        }).catch(() => { /* keep the flat cap */ });
        if (bodyImg.complete) start(); else bodyImg.addEventListener('load', start, { once: true });
      }
      const onResize = () => { cap3d?.resize(); cap3d?.render(capState); };
      window.addEventListener('resize', onResize);
      const cleanupCap = () => {
        disposed = true; window.removeEventListener('resize', onResize); cap3d?.dispose(); cap3d = null;
        bodyEl?.style.removeProperty('--neck');
        const flat = stage.querySelector<HTMLElement>('.cap-closed'); if (flat) flat.style.visibility = '';
      };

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
          <img className="body-img block w-auto" style={{ height: "var(--bh)", clipPath: "inset(calc(var(--neck, 0) * 1%) 0 0 0)" }} src="/images/plx/am-body-v2.webp" alt="" width={530} height={1000} loading="lazy" />
        </div>
        {/* Cap: one asset throughout (rib texture taken from the rendered cap), sized to the
            neck threads. Unscrews (small twist), lifts and tilts. No swap mid-air. */}
        <div className="absolute inset-x-0 z-[4] flex justify-center pointer-events-none" style={{ bottom: "calc(var(--bh) * 0.826 - 4vh)" }} aria-hidden="true">
          <div className="cap-group relative" style={{ width: "calc(var(--bh) * 0.412)", height: "calc(var(--bh) * 0.121)" }}>
            <img className="cap-closed absolute inset-0 w-full h-full" src="/images/plx/am-cap-closed.webp" alt="" width={412} height={121} loading="lazy" />
          </div>
        </div>

      </div>
    </section>
  );
}
