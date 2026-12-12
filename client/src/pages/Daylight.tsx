import { useEffect, type RefObject } from 'react';

// Only move the light, never track the pointer with text or hit areas.
export function useSunlight(scene: RefObject<HTMLElement>) {
  useEffect(() => {
    const target = scene.current!;
    let frame = 0,
      x = 0,
      y = 0;
    const draw = () => {
      frame = 0;
      target.style.setProperty('--ray-x', x + 'px');
      target.style.setProperty('--ray-y', y + 'px');
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !target.closest('[data-motion]')) return;
      const r = target.getBoundingClientRect();
      x = 119 * ((e.clientX - r.x) / r.width - 0.5);
      y = 65 * ((e.clientY - r.y) / r.height - 0.5);
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const rest = () => {
      x = y = 0;
      cancelAnimationFrame(frame);
      draw();
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerleave', rest);
    return () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerleave', rest);
      cancelAnimationFrame(frame);
    };
  }, [scene]);
}

// A separate defocused olive branch casts a moving shadow on the set.
function Branch() {
  return (
    <g>
      <path d="M8 0Q67 144 229 215" fill="none" stroke="currentColor" style={{ strokeWidth: 4 }} />
      <path d="M28 46Q26 103 71 159Q72 105 28 46M58 94Q94 70 174 140Q101 134 58 94M90 126Q89 189 162 252Q151 166 90 126M150 174Q182 149 288 187Q229 204 150 174M187 193Q224 271 276 275Q254 230 187 193M206 204Q246 203 298 245Q245 241 206 204M23 37Q89 58 166 49Q118 15 23 37" />
    </g>
  );
}

export default function Daylight() {
  return (
    <div className="rt-sunlight" aria-hidden="true">
      <div className="rt-boughs">
        <svg viewBox="0 0 1200 750" fill="currentColor" preserveAspectRatio="none">
          <g transform="translate(310 -202) rotate(-11) scale(1.56)">
            <Branch />
          </g>
          <g transform="translate(1265 80) rotate(77) scale(1.12)">
            <Branch />
          </g>
          <g transform="translate(1190 812) rotate(165) scale(1.27)">
            <Branch />
          </g>
        </svg>
      </div>
      <div className="rt-window" />
    </div>
  );
}
