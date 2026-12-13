import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// Render the granular fill once per mount. Scroll moves the cached layers,
// so there's no particle loop, WebGL dependency or video download.
function Dust({ seed }: { seed: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    let state = seed;
    function rand() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    function normal() {
      return (rand() + rand() + rand() + rand() - 2) * 1.72;
    }
    const grains = ['#e9ad67', '#ffeaca', '#efc692', '#c18c60', '#fff5cf'];
    ctx.clearRect(0, 0, 900, 900);
    for (let i = 0; i < 1400; i++) {
      const spread = rand() ** 2;
      const x = 450 + normal() * (66 + spread * 125);
      const y = 490 + normal() * (28 + spread * 98) + Math.sin(x / 85) * 16;
      const radius = (0.55 + rand() ** 4 * 3.4) * (1.25 - 0.45 * spread);
      ctx.globalAlpha = 0.35 + rand() * 0.63;
      ctx.fillStyle = grains[Math.floor(rand() * grains.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * (0.45 + rand() * 0.7), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [seed]);
  return <canvas ref={canvas} width={900} height={900} />;
}

// Observe the bowl, since the entire dial may not fit in landscape.
function Pour() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const stage = canvas.closest<HTMLElement>('.rt-capsule')!;
    if (!canvas.closest('[data-motion]')) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grains = Array.from({ length: 620 }, () => ({
      delay: Math.random() ** 1.45 * 365,
      flight: 175 + Math.random() * 55,
      spread: (Math.random() + Math.random() - 1) * 62,
      size: 1.2 + Math.random() ** 2 * 3.3,
      kick: Math.random() ** 4,
      color: ['#ffefcc', '#f3d4aa', '#e6ac5c', '#d49b62'][Math.floor(Math.random() * 4)],
    }));
    let frame = 0;
    let started = false;
    let visible = false;
    let ready = false;
    let scrolling = false;
    let idle: number | undefined;
    const stop = () => {
      cancelAnimationFrame(frame);
      stage.removeAttribute('data-pouring');
      ctx.clearRect(0, 0, 900, 900);
    };
    const start = () => {
      if (scrolling || started || !visible || !ready || !canvas.closest('[data-motion]')) return;
      started = true;
      window.removeEventListener('scroll', onScroll);
      stage.setAttribute('data-pouring', '');
      const birth = performance.now();
      const draw = (now: number) => {
        const elapsed = now - birth;
        if (elapsed > 650 || !canvas.closest('[data-motion]')) return stop();
        ctx.clearRect(0, 0, 900, 900);
        for (const g of grains) {
          const age = (elapsed - g.delay) / g.flight;
          if (age < 0 || age > 1.32) continue;
          const fall = Math.min(1, age);
          const bounce = Math.max(0, age - 1) / 0.32;
          const x = 285 + g.spread * (0.45 + fall * 0.55 + bounce * g.kick) + 78 * (1 - fall);
          const y = 138 + (370 - g.spread * 0.5) * fall ** 2 - 125 * bounce * (1 - bounce) * g.kick;
          ctx.globalAlpha = Math.min(1, age * 4) * (1 - bounce);
          ctx.fillStyle = g.color;
          ctx.fillRect(x, y, g.size, g.size * (1 + fall * (age < 1 ? 0.65 : 0)));
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    };
    // An anchor jump can bring the bowl into view halfway through a scroll.
    const onScroll = () => {
      scrolling = true;
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        scrolling = false;
        start();
      }, 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else if (started) stop();
    }, { rootMargin: '-' + (document.querySelector('.rt-nav')?.clientHeight ?? 0) + 'px 0px 0px' });
    observer.observe(stage.querySelector('.rt-bowl')!);
    const timer = window.setTimeout(() => {
      ready = true;
      start();
    }, 320);
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(idle);
      clearTimeout(timer);
      observer.disconnect();
      stop();
    };
  }, []);
  return <canvas ref={surface} className="rt-pour" width={900} height={900} aria-hidden="true" />;
}

function Dial() {
  return (
    <svg
      viewBox="0 0 500 500"
      className="rt-dial"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="250" cy="250" r="232" opacity=".5" style={{ strokeWidth: 0.85 }} />
      <circle
        cx="250"
        cy="250"
        r="216"
        opacity=".55"
        pathLength="120"
        strokeDasharray=".065 .935"
        style={{ strokeWidth: 6 }}
      />
      <circle
        cx="250"
        cy="250"
        r="213"
        opacity=".85"
        pathLength="24"
        strokeDasharray=".021 .979"
        style={{ strokeWidth: 13 }}
      />
      <circle cx="250" cy="250" r="196" opacity=".35" style={{ strokeWidth: 0.65 }} />
      <g className="rt-arcs" strokeLinecap="round" strokeWidth="3">
        <path pathLength="1" d="M250 18 A232 232 0 0 0 18 250" />
        <path pathLength="1" d="M250 18 A232 232 0 0 1 482 250" />
      </g>
      <path d="M250 475L254 482L250 489L246 482Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

type CapsuleProps = {
  selected: number;
  options: { name: string; icon: LucideIcon }[];
  choose: (part: number) => void;
};

export default function Capsule({ selected, options, choose }: CapsuleProps) {
  const [pour, setPour] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const scoop = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (scoop.current?.complete) {
      if (scoop.current.naturalWidth) setLoaded(true);
      else setFailed(true);
    }
  }, []);
  return (
    <div className="rt-instrument">
      <div className="rt-capsule" data-part={selected}>
        <Dial />
        <div className="rt-hand" aria-hidden="true">
          <span />
        </div>
        <div className="rt-orbit" aria-hidden="true">
          <div className="rt-shell" data-plane="cap">
            <img loading="lazy" src="/ritual/shell.webp" width={510} height={700} alt="" />
          </div>
          <div className="rt-dust" data-plane="grains">
            <Dust seed={81} />
            <Dust seed={49} />
          </div>
          <div className="rt-fill" data-plane="base">
            <img loading="lazy" src="/ritual/fill.webp" width={510} height={700} alt="" />
          </div>
        </div>
        <div className="rt-scoop" aria-hidden="true" data-ready={loaded}>
          <img ref={scoop} src="/ritual/spoon.webp" loading="lazy" width={960} height={740}
            alt="" hidden={failed} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        </div>
        {failed && selected === 1 && <span className="rt-scoop-fallback">Daily Powder</span>}
        <span className="rt-bowl" aria-hidden="true" />
        {selected === 1 && loaded && !failed && <Pour key={'pour-' + pour} />}
        <div className="rt-hands" role="group" aria-label="Choose a part of the daily system">
          {options.map(({ icon: Icon, name }, i) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-pressed={i === selected}
              onClick={() => {
                if (i === 1 && selected === 1) setPour((value) => value + 1);
                choose(i);
              }}
              aria-controls="rt-selection"
            >
              <Icon size={23} />
            </button>
          ))}
        </div>
      </div>
      <div id="rt-selection" role="status" aria-atomic="true" className="rt-dial-label">
        <strong>{options[selected].name}</strong>
        <span>{['3 morning capsules', 'One scoop in the morning. One in the evening.', '3 evening capsules'][selected]}</span>
      </div>
    </div>
  );
}
