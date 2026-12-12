import { useEffect, useRef } from 'react';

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

export default function Capsule({ selected }: { selected: number }) {
  return (
    <div className="rt-capsule" aria-hidden="true" data-part={selected}>
      <div className="rt-orbit">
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
    </div>
  );
}
