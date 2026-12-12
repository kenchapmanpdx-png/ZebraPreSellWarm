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
    for (let i = 0; i < 2100; i++) {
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

// Powder falls onto the bowl and kicks a few grains back up. This runs once
// when powder is selected and ends on a still shot of the heaped scoop.
function Pour() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    if (!canvas.closest('[data-motion]')) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grains = Array.from({ length: 1800 }, (_, i) => ({
      start: Math.random() * 1.32,
      x: (Math.random() + Math.random() + Math.random() - 1.5) * 55,
      depth: Math.random(),
      speed: 1.4 + Math.random() * 0.6,
      side: Math.random() * 2 - 1,
      color: ['#f3d4aa', '#ffedcc', '#e6ac5c', '#d49b62'][i % 4],
    }));
    let frame = 0;
    const birth = performance.now() + 300;
    const run = (t: number) => {
      const time = (t - birth) / 1000;
      ctx.clearRect(0, 0, 900, 900);
      if (time > 2.4 || !canvas.closest('[data-motion]')) return;
      for (const g of grains) {
        const age = (time - g.start) * g.speed;
        if (age < 0 || age > 1.65) continue;
        const bounce = Math.max(0, age - 1);
        const x = 260 + g.x + 85 * (1 - Math.min(1, age)) + g.side * bounce * 310;
        const y =
          120 +
          320 * Math.min(1, age) ** 2 +
          Math.abs(g.x) * 0.32 +
          22 * g.depth -
          225 * bounce * g.depth +
          448 * bounce * bounce;
        const size = 1.4 + g.depth * 3.25;
        ctx.globalAlpha = Math.min(1, age * 1.3, Math.max(0, 1 - bounce * 1.55)) * 0.9;
        ctx.fillStyle = g.color;
        ctx.fillRect(x, y, size, age < 1 ? size * (1 + age * 0.84) : size);
      }
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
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
  return (
    <div className="rt-capsule" data-part={selected}>
      <Dial />
      <div className="rt-dial-label" key={selected} role="status">
        {['Morning · 3 capsules', 'Powder · 1 scoop twice daily', 'Evening · 3 capsules'][
          selected
        ] ?? 'Choose a part'}
      </div>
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
      <div className="rt-scoop" aria-hidden="true">
        {selected === 1 && <img src="/ritual/spoon.webp" width={960} height={740} alt="" />}
      </div>
      {selected === 1 && <Pour key={pour} />}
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
            aria-controls={'part-' + i}
          >
            <Icon size={23} />
          </button>
        ))}
      </div>
    </div>
  );
}
