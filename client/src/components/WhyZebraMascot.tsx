/* client/src/components/WhyZebraMascot.tsx
 *
 * The brand's positioning statement. Typographic section, no card.
 * Signature scroll (DESIGN.md): words brighten as the quote passes through
 * the viewport (CSS view-timeline, unpinned, opacity only). The CSS default
 * is every word at full opacity, so no-JS, reduced motion and browsers
 * without scroll timelines read the finished quote.
 */
import type { CSSProperties } from "react";
import HerdWalk from "./HerdWalk";

const SEGMENTS: { text: string; className?: string }[] = [
  { text: "Medical schools teach," },
  { text: "\"When you hear hoofbeats, think horses,\"", className: "italic" },
  { text: "but sometimes, it's a Zebra.", className: "italic text-[#B36B4D]" },
];

export default function WhyZebraMascot() {
  let i = 0;
  return (
    <section
      aria-labelledby="why-zebra-heading"
      className="bg-[#F2F0EA] px-5 md:px-8 py-24 md:py-36"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
        <div className="md:col-span-4">
          <h2 id="why-zebra-heading" data-reveal="left" className="zt-h2 font-serif font-bold text-[#3D3733]">
            Why <span className="text-[#0F2A22] italic">"Zebra"</span>?
          </h2>
          <p data-reveal="left" style={{ "--d": "120ms" } as CSSProperties} className="mt-5 text-lg text-[#5D5752] max-w-[24rem]">
            The Zebra is the mascot for <span className="font-bold text-[#3D3733]">rare conditions</span>.
          </p>
        </div>

        <div className="md:col-span-8">
          <blockquote
            className="zt-words font-serif text-[#3D3733] leading-[1.25] tracking-[-0.015em]"
            style={{ fontSize: "clamp(1.75rem, 2.2vw + 1rem, 3rem)" }}
          >
            {SEGMENTS.map((seg, s) => (
              <span key={s} className={seg.className}>
                {seg.text.split(" ").map((word, w) => {
                  const idx = i++;
                  return (
                    <span key={w}>
                      <span className="w" style={{ "--i": idx } as CSSProperties}>
                        {word}
                      </span>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </blockquote>
          <p data-reveal className="mt-8 font-serif text-xl md:text-2xl italic text-[#8F5238]">
            We see you.
          </p>
        </div>
      </div>

      {/* The saying, acted out: hoofbeats, horses ... and one zebra. */}
      <div className="mt-16 md:mt-20 -mx-5 md:-mx-8">
        <HerdWalk />
      </div>
    </section>
  );
}
