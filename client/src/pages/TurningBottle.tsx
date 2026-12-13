import { memo, useEffect, useRef, type PointerEvent as ReactPointer } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// Four views of a single label. Draw once at print resolution, then sample
// the visible arc of the cylinder. Compress the wrap at the silhouette.
const panels = [
  ['Vitamin B12', 'Methylcobalamin', 'Daily amount', '1,000 mcg'],
  ['Capsule shell', 'Plant-based HPMC', 'Flow agents', 'Rice hull concentrate', 'and L-leucine'],
  ['Quality checks', 'Before production', 'Each lot', 'Certificate of', 'Analysis'],
];
const front = 'ZebraThrive AM capsules';
const step = Math.PI / 2;
const side = 472;
const diameter = 600;
const height = 750;

function label() {
  const sheet = document.createElement('canvas');
  sheet.width = side * 4;
  sheet.height = height;
  const pen = sheet.getContext('2d');
  if (!pen) return;
  const paper = '#fff1da',
    pine = '#0a291f',
    foil = '#a3582e',
    light = '#efbb80';
  const serif = '"Playfair Display Variable", Georgia, serif';
  const sans = '"Montserrat Variable", sans-serif';
  pen.fillStyle = paper;
  pen.fillRect(0, 0, sheet.width, height);
  pen.fillStyle = pine;
  pen.fillRect(0, 423, sheet.width, height - 423);
  pen.fillStyle = foil;
  pen.fillRect(0, 418, sheet.width, 5);
  pen.fillStyle = light;
  pen.fillRect(0, 423, sheet.width, 2);
  pen.textAlign = 'center';
  const write = (copy: string, y: number, font: string, color = pine, tracking = 0) => {
    pen.font = font;
    pen.letterSpacing = tracking + 'px';
    pen.fillStyle = color;
    pen.fillText(copy, 0, y, side - 80);
  };
  const rule = (y: number, half: number, clr = foil) => {
    pen.fillStyle = clr;
    pen.fillRect(-half, y, half * 2, 2);
  };
  pen.translate(side / 2, 0);
  const lettering = 0.79;
  pen.scale(lettering, 1);
  pen.save();
  pen.translate(-41, 40);
  pen.scale(0.93, 1.16);
  pen.fillStyle = foil;
  document.querySelectorAll('.rt-nav .rt-logo svg path').forEach((p) => {
    pen.fill(new Path2D(p.getAttribute('d') || ''), 'evenodd');
  });
  pen.restore();
  write('ZebraThrive', 238, '550 86px ' + serif, pine, -2.5);
  rule(270, 150);
  write('DAILY NUTRIENTS', 329, '600 30px ' + sans, pine, 2);
  write('FOR SENSITIVE SYSTEMS', 370, '580 24px ' + sans, pine, 1.8);
  pen.save();
  pen.translate(0, 497);
  pen.fillStyle = light;
  pen.beginPath();
  pen.arc(0, 0, 18, 0, Math.PI * 2);
  pen.fill();
  for (let i = 0; i < 20; i++) {
    pen.rotate(Math.PI / 10);
    pen.fillRect(-1, 23, 2, 9);
  }
  pen.restore();
  write('a.m.', 593, '540 80px ' + serif, light);
  write('3 capsules', 642, '500 29px ' + sans, paper);
  rule(674, 169, light);
  write('90 CAPSULES', 719, '550 19px ' + sans, paper, 3);
  panels.forEach(([title, detail, caption, one, two], i) => {
    pen.translate(side / lettering, 0);
    pen.beginPath();
    pen.strokeStyle = foil;
    pen.lineWidth = 2;
    pen.arc(0, 110, 52, 0, 2 * Math.PI);
    pen.stroke();
    write('0' + (i + 1), 124, 'italic 500 43px ' + serif, foil);
    write(title, 252, '540 65px ' + serif, pine, -1);
    rule(290, 94);
    write(detail, 359, '560 39px ' + sans, pine);
    write(caption.toUpperCase(), 523, '580 23px ' + sans, light, 2.5);
    rule(552, 76, light);
    write(one, two ? 618 : 651, two ? '560 36px ' + sans : '540 64px ' + serif, paper);
    if (two) write(two, 667, '550 34px ' + sans, paper);
  });
  return sheet;
}

// A second optical view samples the very same print as it unrolls.
// [vertical focus in print pixels, width of the magnified detail]
const targets = [
  [93, 118, 0, 156],
  [623, 306, 428, height],
  [296, 389, 170, 414],
  [595, 277, 428, height],
];

function projector(canvas: HTMLCanvasElement, lens: HTMLCanvasElement) {
  const wrap = label();
  const ctx = canvas.getContext('2d');
  if (!ctx || !wrap) return;
  const optic = lens.getContext('2d');
  const distance = 2.56;
  const tangent = Math.sqrt(distance ** 2 - 1);
  const columns = Array.from({ length: diameter }, (_, x) => {
    const pos = ((x + 0.5) * 2) / diameter - 1;
    const angle = Math.asin((pos * distance) / Math.hypot(tangent, pos)) - Math.atan(pos / tangent);
    return wrap.width * (1.125 + angle / (Math.PI * 2));
  });
  return (angle: number) => {
    const shift = (angle * wrap.width) / (2 * Math.PI);
    for (let x = 0; x < diameter; x++) {
      const u = (((columns[x] + shift) % wrap.width) + wrap.width) % wrap.width;
      ctx.drawImage(wrap, Math.min(wrap.width - 1, u), 0, 1, height, x, 0, 1, height);
    }
    if (!optic) return;
    const position = (((angle / step) % 4) + 4) % 4;
    const first = Math.floor(position);
    const blend = (1 - Math.cos((position - first) * Math.PI)) / 2;
    const [y, w, low, high] = targets[first].map(
      (v, i) => v + (targets[(first + 1) % 4][i] - v) * blend,
    );
    // Match the printing aspect ratio and extend the paper at the crop edge.
    const h = w / 0.79;
    const x = (position + 0.5) * side - w / 2;
    optic.fillStyle = y < 420 ? '#fff1da' : '#0a291f';
    optic.fillRect(0, 0, lens.width, lens.height);
    // The rim falls off into the matching paper tint instead of cutting
    // through text at the top or bottom of the next print block.
    const a = Math.max(low, y - h / 2);
    const b = Math.min(high, y + h / 2);
    const copy = (start: number) =>
      optic.drawImage(
        wrap,
        start,
        a,
        w,
        b - a,
        0,
        ((a - y + h / 2) * lens.height) / h,
        lens.width,
        ((b - a) * lens.height) / h,
      );
    copy(x);
    if (x + w > wrap.width) copy(x - wrap.width);
    const glass = lens.parentElement!;
    glass.style.top = 32.44 + (y / height) * 55.56 + '%';
  };
}

function TurningBottle({ face, onFace }: { face: number; onFace: (face: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const optic = useRef<HTMLCanvasElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const motion = useRef({
    angle: 0,
    frame: 0,
    ready: false,
    draw: undefined as undefined | ((a: number) => void),
  });
  const turn = useRef<{ id: number; x: number; angle: number; radius: number } | null>(null);
  const current = useRef(face);
  function settle(index: number) {
    const state = motion.current;
    cancelAnimationFrame(state.frame);
    const from = state.angle;
    const delta = index * step - from;
    const travel = delta - Math.round(delta / (step * 4)) * step * 4;
    // A small correction should settle sooner than a full quarter turn.
    const distance = Math.abs(travel) / step;
    const duration =
      holder.current?.closest('[data-motion]') && distance > 0.001
        ? Math.min(925, 200 + 555 * distance)
        : 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      state.angle =
        t === 1
          ? index * step
          : from + (travel * (1 - (1 + 6 * t) * Math.exp(-6 * t))) / (1 - 7 * Math.exp(-6));
      state.draw?.(state.angle);
      if (t < 1) state.frame = requestAnimationFrame(tick);
    };
    tick(start);
  }
  useEffect(() => {
    const group = holder.current!,
      state = motion.current;
    let disposed = false;
    const initialize = async () => {
      await document.fonts.ready;
      if (disposed || !canvas.current || !optic.current) return;
      state.draw = projector(canvas.current, optic.current);
      if (!state.draw) return;
      state.ready = true;
      group.setAttribute('data-ready', '');
      state.angle = current.current * step;
      settle(current.current);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void initialize();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(group.querySelector('.rt-plinth')!);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(state.frame);
      state.ready = false;
      state.draw = undefined;
    };
  }, []);
  useEffect(() => {
    current.current = face;
    if (motion.current.ready) settle(face);
  }, [face]);
  const start = (e: ReactPointer<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || !motion.current.ready) return;
    cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
    turn.current = {
      id: e.pointerId,
      x: e.clientX,
      angle: motion.current.angle,
      radius: e.currentTarget.clientWidth * 0.42,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: ReactPointer<HTMLDivElement>) => {
    const hold = turn.current;
    if (!hold || e.pointerId !== hold.id) return;
    const state = motion.current;
    state.angle = hold.angle - (e.clientX - hold.x) / hold.radius;
    if (!state.frame)
      state.frame = requestAnimationFrame(() => {
        state.frame = 0;
        state.draw?.(state.angle);
      });
  };
  function release(e: ReactPointer<HTMLDivElement>) {
    const hold = turn.current;
    if (!hold || e.pointerId !== hold.id) return;
    turn.current = null;
    const dx = e.clientX - hold.x;
    const snap = Math.round(motion.current.angle / step);
    let next = ((snap % 4) + 4) % 4;
    if (Math.abs(dx) < 5) next = (face + 1) % 4;
    else if (next === face && Math.abs(dx) > hold.radius * 0.32)
      next = (face + (dx > 0 ? 3 : 1)) % 4;
    if (next === face) settle(face);
    else onFace(next);
  }
  return (
    <div className="rt-viewer" ref={holder} role="group" aria-label="Explore the AM bottle">
      <div className="rt-plinth">
        <svg
          className="rt-graticule"
          viewBox="0 0 600 600"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="300" cy="300" r="280" strokeWidth=".8" />
          <circle
            cx="300"
            cy="300"
            r="274"
            pathLength="180"
            strokeWidth="5"
            strokeDasharray=".07 .93"
          />
          <circle cx="300" cy="300" r="238" strokeWidth=".6" strokeDasharray="2 6" />
          <path d="M12 300H34M300 12V34M566 300H588M300 566V588" />
          <g className="rt-bearing">
            <path d="M300 20a280 280 0 0 1 280 280" strokeWidth="2.5" />
            <path d="M291 20q9 0 9 -11q0 11 9 11q-9 0 -9 11q0 -11 -9 -11" fill="currentColor" />
          </g>
        </svg>
        <div className="rt-dais" aria-hidden="true">
          <span />
        </div>
        <div
          className="rt-bottle"
          onPointerDown={start}
          onPointerMove={drag}
          onPointerUp={release}
          onLostPointerCapture={() => {
            if (turn.current) {
              turn.current = null;
              settle(face);
            }
          }}
        >
          <img
            src="/ritual/amber.webp"
            loading="lazy"
            draggable="false"
            alt="Amber ZebraThrive morning bottle with an illustrative label"
            width="640"
            height="1200"
          />
          <div className="rt-paper" aria-hidden="true">
            <span>
              ZebraThrive
              <br />
              <em>a.m.</em>
            </span>
            <canvas ref={canvas} width={diameter} height={height} />
          </div>
          <div className="rt-glass" aria-hidden="true">
            <canvas ref={optic} width={496} height={496} />
          </div>
        </div>
      </div>
      <div className="rt-spin">
        <button
          type="button"
          onClick={() => onFace((face + 3) % 4)}
          aria-label="Previous bottle panel"
        >
          <ArrowLeft size={19} />
        </button>
        <span>{['Turn the bottle', '01 Ingredients', '02 Excipients', '03 Testing'][face]}</span>
        <button type="button" onClick={() => onFace((face + 1) % 4)} aria-label="Next bottle panel">
          <ArrowRight size={19} />
        </button>
      </div>
      <span className="sr-only" role="status">
        {face ? panels[face - 1].join('. ') : front}
      </span>
    </div>
  );
}

export default memo(TurningBottle);
