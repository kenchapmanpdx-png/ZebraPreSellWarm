/* client/src/components/BrandByNumbers.tsx
 *
 * Four disclosed facts as a ruled ledger. Real values render in the
 * prerendered HTML. Under full motion, rows slide in and numbers count up
 * once as each row enters (owner's call; Playbook D29 would keep trust
 * figures static, recorded in DESIGN.md).
 */
import { useEffect, useRef, useState } from "react";
import { useMotionOK } from "@/hooks/useMotionOK";

const stats = [
  {
    target: 26,
    suffix: '',
    label: 'Active ingredients',
    blurb: 'Each one has a stated reason, form and dose, with the evidence level on its ingredient page. None included for marketing.',
  },
  {
    target: 100,
    suffix: '%',
    label: 'Lots checked before production',
    blurb: 'Every ingredient lot will be checked against its Certificate of Analysis before production.',
  },
  {
    target: 11,
    suffix: ' areas',
    label: 'Research areas',
    blurb: 'From collagen formation to the gut lining, each labeled by evidence level. Where the research is lab-only, we say so.',
  },
  {
    target: 0,
    suffix: '',
    label: 'Proprietary blends',
    blurb: 'Every ingredient and dose is disclosed. Every excipient and carrier we have confirmed is listed, and we name the ones still being confirmed.',
  },
];

export default function BrandByNumbers() {
  const listRef = useRef<HTMLUListElement>(null);
  const motionOK = useMotionOK();
  const [counts, setCounts] = useState<number[]>(stats.map((s) => s.target));

  useEffect(() => {
    const list = listRef.current;
    if (!list || !motionOK || typeof IntersectionObserver === "undefined") {
      setCounts(stats.map((s) => s.target));
      return;
    }
    if (list.getBoundingClientRect().top < window.innerHeight) return; // already on screen: keep real values
    setCounts(stats.map(() => 0));
    const run = (idx: number) => {
      const target = stats[idx].target;
      if (!target) return;
      const start = performance.now();
      const dur = 1400;
      const tick = (now: number) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        setCounts((prev) => {
          const next = [...prev];
          next[idx] = Math.round(target * eased);
          return next;
        });
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const idx = Number((e.target as HTMLElement).dataset.idx);
          window.setTimeout(() => run(idx), 150);
          io.unobserve(e.target);
        });
      },
      { threshold: 0.4 }
    );
    list.querySelectorAll("[data-idx]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [motionOK]);

  return (
    <section id="by-the-numbers" aria-labelledby="numbers-heading" className="bg-[#F2F0EA] px-5 md:px-8 py-24 md:py-32">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
        <div className="md:col-span-5">
          <h2 id="numbers-heading" data-reveal="left" className="zt-h2 font-serif font-bold text-[#3D3733]">
            Built on stated evidence, lot checks and{' '}
            <span className="text-[#B36B4D] italic font-normal">disclosed excipients</span>.
          </h2>
          <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-[#5D5752]">
            Every line in the formula has to earn its place. Here is what that looks like in numbers.
          </p>
        </div>

        <ul ref={listRef} data-reveal-stagger="130" className="md:col-span-7 border-t border-[color:var(--zt-line-2)]">
          {stats.map((s, i) => (
            <li key={s.label} data-idx={i} data-reveal="right" className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[9rem_1fr] gap-x-6 border-b border-[color:var(--zt-line-2)] py-7">
              <p className="font-serif font-bold leading-none tracking-[-0.03em] text-[#3D3733] text-[2.75rem] sm:text-[3.5rem]">
                <span className="tabular-nums">{counts[i]}</span>
                {s.suffix && <span className="text-[#8F5238] italic font-medium text-[0.5em] tracking-normal">{s.suffix}</span>}
              </p>
              <div>
                <h3 className="font-sans text-base font-bold tracking-normal text-[#3D3733]">{s.label}</h3>
                <p className="mt-1.5 max-w-[34rem] text-base leading-relaxed text-[#5D5752]">{s.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
