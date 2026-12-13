import { memo, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const tau = 2 * Math.PI;

// A pen-drawn background behind the original zebra engraving. The ridges,
// trees and shore are cached at the displayed size. No video or frame assets.
function landscape(w: number, scale: number) {
  let seed = 925;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const silhouettes = (depth: number) => {
    const layer = document.createElement('canvas');
    layer.width = Math.ceil(w * scale);
    layer.height = Math.ceil(324 * scale);
    const c = layer.getContext('2d')!;
    c.scale(scale, scale);
    c.translate(0, -176);
    const ridge = (x: number) => {
      const t = x / w;
      const side = Math.abs(t - 0.5) * 2;
      return (
        405 -
        (1 - depth) * 17 -
        side * (depth ? 85 : 155) +
        12 * Math.sin(t * 16 + depth * 5) +
        6 * Math.cos(t * 43) +
        2 * Math.cos(t * 119 + depth) +
        2 * Math.sin(t * 78)
      );
    };
    const tree = (x: number, y: number, h: number) => {
      c.save();
      c.translate(x, y);
      c.scale(h / 100, h / 100);
      c.fillStyle = depth ? '#a05f39' : '#c38057';
      c.beginPath();
      c.moveTo(-7, 1);
      c.bezierCurveTo(0, -41, -8, -68, -46, -75);
      c.quadraticCurveTo(-18, -73, 0, -51);
      c.quadraticCurveTo(18, -82, 49, -81);
      c.bezierCurveTo(11, -72, -1, -32, 6, 1);
      c.fill();
      for (let k = 0; k < 60; k++) {
        const dx = (random() - 0.5) * 143;
        c.beginPath();
        c.ellipse(
          dx,
          -92 + (dx * dx) / 245 + random() * 7,
          6 + random() * 12,
          2 + random() * 7,
          0,
          0,
          tau,
        );
        c.fill();
      }
      c.restore();
    };
    c.beginPath();
    c.moveTo(0, 500);
    for (let x = 0; x <= w + 2; x += 2) c.lineTo(x, ridge(x) - random() * 2);
    c.lineTo(w, 500);
    c.closePath();
    const color = c.createLinearGradient(0, 305, 0, 445);
    color.addColorStop(0, depth ? '#c07a45' : '#bd6744');
    color.addColorStop(1, depth ? '#eeb87a' : '#f9ca8d');
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = '#b9663c';
    c.lineWidth = 0.75;
    c.stroke();
    for (let i = 0; i < 1750; i++) {
      const x = random() * w,
        y = ridge(x) + 1 + random() ** 1.7 * 46;
      c.fillStyle = i % 3 ? '#fff2d278' : '#8c4a2240';
      c.fillRect(x, y, random() * 13, 0.8);
    }
    for (let k = 0; k < 30; k++) {
      const x = w * (0.1 + random() * 0.8);
      if (Math.abs(x - w / 2) < w * 0.095) continue;
      tree(x, ridge(x) + 3, (depth ? 5 : 2) + random() ** 3 * (depth ? 32 : 14));
    }
    return layer;
  };
  const hills = [silhouettes(0), silhouettes(1)];
  const ripples = Array.from({ length: 158 }, () => ({
    x: (random() + random() - 1) * 165,
    y: random(),
    phase: random() * tau,
    l: random() * 26 + 2,
  }));
  const glints = Array.from({ length: 64 }, () => ({
    x: random() * w,
    y: random() * 240,
    phase: random() * tau,
    r: random() ** 2 * 2.5 + 0.75,
  }));
  return (ctx: CanvasRenderingContext2D, t: number, day: number) => {
    ctx.clearRect(0, 0, w, 500);
    const x = w / 2;
    const y = 490 - day * 136 + 5 * Math.cos(t * 0.53);
    const dusk = ctx.createLinearGradient(0, 100, 0, 500);
    dusk.addColorStop(0, '#ffedca00');
    dusk.addColorStop(0.5, '#ffb3705c');
    dusk.addColorStop(0.83, '#f58b4b99');
    dusk.addColorStop(1, '#e69c69');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, w, 500);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 329);
    glow.addColorStop(0, '#fffde4');
    glow.addColorStop(0.4, '#fff1b9cc');
    glow.addColorStop(1, '#ffe08c00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, 500);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.09 * day + 0.03 * Math.sin(t * 0.4));
    ctx.strokeStyle = '#fff7cf99';
    ctx.beginPath();
    for (let i = 0; i < 116; i++) {
      ctx.rotate(tau / 116);
      ctx.moveTo(0, 94);
      ctx.lineTo(0, i % 3 ? 135 : 183);
    }
    ctx.stroke();
    for (const r of [93, 100, 125]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.stroke();
    }
    ctx.restore();
    const sun = ctx.createLinearGradient(0, y - 84, 0, y + 53);
    sun.addColorStop(0, '#f49752');
    sun.addColorStop(0.6, '#e86539');
    sun.addColorStop(1, '#d9623a');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(x, y, 83, 0, tau);
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 25; i++) {
      ctx.fillStyle = '#ffdc96a8';
      ctx.fillRect(x - 84, y + i * 5 - 46, 168, 0.75 + 0.105 * i);
    }
    ctx.restore();
    // Thin streaks of cloud at different altitudes and wind speeds.
    for (let k = 0; k < 12; k++) {
      const dx = ((k * 389 + t * (3 + (k % 5)) + day * 53) % (w + 470)) - 235;
      const dy = 245 + ((k * 139) % 127);
      ctx.fillStyle = '#fff6db8c';
      ctx.beginPath();
      ctx.moveTo(dx - 200, dy);
      ctx.quadraticCurveTo(dx - 100, dy - 1, dx - 44, dy - 4);
      ctx.quadraticCurveTo(dx, dy - 13, dx + 61, dy - 4);
      ctx.lineTo(dx + 210, dy + 2);
      ctx.fill();
    }
    hills.forEach((layer, i) => {
      ctx.globalAlpha = i ? 0.78 : 0.44;
      ctx.drawImage(layer, 0, 176 + (1 - day) * (i ? 23 : 49), w, 324);
    });
    ctx.globalAlpha = 1;
    const water = ctx.createLinearGradient(0, 413, 0, 500);
    water.addColorStop(0, '#ffe4a1');
    water.addColorStop(0.48, '#f9bd82');
    water.addColorStop(1, '#f6d3a9');
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.22, 500);
    ctx.quadraticCurveTo(x - 99, 471, x - w * 0.28, 446);
    ctx.lineTo(x - w * 0.125, 414);
    ctx.lineTo(x + w * 0.125, 414);
    ctx.lineTo(x + w * 0.28, 446);
    ctx.quadraticCurveTo(x + 99, 471, x + w * 0.22, 500);
    ctx.fill();
    for (const r of ripples) {
      const v = Math.sin(t * 2.4 + r.phase);
      ctx.globalAlpha = 0.58 + v * 0.4;
      ctx.fillStyle = Math.abs(r.x) < 13 + r.y * 38 ? '#fffde6' : '#dd8959';
      ctx.fillRect(
        x + r.x - r.l / 2 + v * 5,
        415 + 84 * r.y + v,
        r.l * (1 + 0.35 * v),
        1 + 1.7 * r.y,
      );
    }
    ctx.fillStyle = '#fffce0';
    for (const g of glints) {
      const drift = (g.y + 4 * t + 27 * day) % 240;
      ctx.globalAlpha =
        Math.sin((drift * Math.PI) / 240) * (0.55 + 0.42 * Math.sin(t * 2 + g.phase));
      ctx.beginPath();
      ctx.arc(g.x + 12 * Math.sin(t * 0.48 + g.phase), 450 - drift, g.r, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The flock banks above the water. Each bird has its own wing beat.
    for (let i = 0; i < 8; i++) {
      const phase =
        (t / 27 + 0.39 + 0.17 * day + 1 + (i % 4) * 0.042 - Math.floor(i / 4) * 0.149) % 1;
      const bx = phase * (w + 170) - 85;
      const by =
        283 - day * 31 + (i % 4) * 18 + 22 * Math.sin(phase * tau + i * 0.15) - (i > 3 ? 41 : 0);
      const wing = 8 * Math.sin(t * (4 + 0.13 * i) + i * 1.7) - 3;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(0.55 + (i % 3) * 0.24, 0.55 + (i % 3) * 0.24);
      ctx.rotate(0.2 * Math.cos(phase * tau + i));
      ctx.fillStyle = '#834325';
      ctx.beginPath();
      ctx.moveTo(-21, wing);
      ctx.quadraticCurveTo(-9, wing - 3, 0, 0);
      ctx.quadraticCurveTo(8, wing - 2, 21, wing + 1);
      ctx.quadraticCurveTo(11, wing - 1, 0, 5);
      ctx.quadraticCurveTo(-10, wing, -21, wing);
      ctx.fill();
      ctx.restore();
    }
  };
}

export default memo(function Savannah({
  miniature = false,
  suspended = false,
}: {
  miniature?: boolean;
  suspended?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(false);
  const clock = useRef(0);
  const sunPosition = useRef(1);
  useEffect(() => {
    const node = canvas.current!;
    const context = node.getContext('2d');
    if (!context || suspended) return;
    const root = node.closest('.rt-reserve') ?? node;
    const page = document.querySelector('.ritual');
    let visible = false,
      frame = 0,
      previous = 0,
      width = 0,
      day = sunPosition.current;
    let render: ReturnType<typeof landscape> | undefined;
    const moving = () =>
      !paused && page?.hasAttribute('data-motion') && (!miniature || clock.current < 4.8);
    const position = () => {
      if (!visible || !moving() || miniature) return;
      const rect = root.getBoundingClientRect();
      day = Math.min(
        1,
        Math.max(0, (innerHeight - rect.top - rect.height * 0.24) / (rect.height * 0.74)),
      );
      sunPosition.current = day;
    };
    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      if (moving()) frame = requestAnimationFrame(draw);
      if (previous && now - previous < 32 && frame) return;
      if (!render) {
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        width = (500 * rect.width) / rect.height;
        const scale = Math.min(1860 / width, (rect.width * Math.min(devicePixelRatio, 2)) / width);
        node.width = Math.round(width * scale);
        node.height = Math.round(500 * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        render = landscape(width, scale);
        position();
      }
      if (previous && !paused) clock.current += Math.min(0.08, (now - previous) / 1000);
      previous = now;
      const progress = miniature ? Math.min(1, clock.current / 2.2) : day;
      render(context, clock.current, page?.hasAttribute('data-motion') ? progress : 1);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible) frame = requestAnimationFrame(draw);
    };
    const sizes = new ResizeObserver(() => {
      render = undefined;
      restart();
    });
    sizes.observe(node);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      position();
      restart();
    });
    observer.observe(node);
    const preference = new MutationObserver(restart);
    if (page) preference.observe(page, { attributes: true, attributeFilter: ['data-motion'] });
    if (!miniature) window.addEventListener('scroll', position, { passive: true });
    document.addEventListener('visibilitychange', restart);
    return () => {
      observer.disconnect();
      preference.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', position);
      document.removeEventListener('visibilitychange', restart);
    };
  }, [paused, miniature, suspended]);
  return (
    <>
      <div
        className={miniature ? 'rt-illustration rt-miniature' : 'rt-illustration'}
        aria-hidden="true"
      >
        <canvas ref={canvas} />
        <svg className="rt-parchment" viewBox="0 0 830 277" fill="#fff3d9">
          <path d="M11 160Q16 118 55 124L88 128Q117 89 146 91L158 103L157 129L147 152L139 146L130 127L111 165L90 182L40 183L24 206Z" />
          <path d="M145 155L167 144L183 156L209 158Q230 159 231 182L223 202L216 190L184 190L166 164Z" />
        </svg>
        <img loading="lazy" width="2172" height="724" alt="" src="/ritual/veld.webp" />
      </div>
      {!miniature && (
        <button
          type="button"
          className="rt-pause"
          onClick={() => pause(!paused)}
          aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
});
