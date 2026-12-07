/* client/src/components/OurStory.tsx
 *
 * Founder story. One photo element (mobile: mid-story, desktop: left column).
 * Supporting scroll motion (DESIGN.md): the photo frame opens and the photo
 * drifts inside it (CSS view-timeline, ±5% at 1.12 scale). CSS default is the
 * plain, fully visible photo. No timed entrances on the copy.
 */
import { ArrowRight, Heart } from "lucide-react";
import { Link } from "wouter";
import type { CSSProperties } from "react";

const extLink = "zt-link";

export default function OurStory() {
  return (
    <section id="story" aria-labelledby="story-heading" className="bg-[#EBE8E1] px-5 md:px-8 py-24 md:py-36 scroll-mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-x-16 lg:gap-x-24 gap-y-12">

        {/* A: heading + the story */}
        <div className="md:col-start-7 md:col-span-6 md:row-start-1">
          <h2 id="story-heading" data-reveal className="zt-h2 font-serif font-bold text-[#3D3733]">
            Why ZebraThrive <span className="text-[#B36B4D] italic font-normal">exists</span>.
          </h2>

          <div data-reveal-stagger="110" className="mt-8 space-y-6 text-lg leading-relaxed text-[#5D5752] max-w-[38rem]">
            <p data-reveal className="font-serif text-2xl md:text-[1.75rem] leading-snug text-[#3D3733]">
              Behind every bottle is a deeper purpose and her name is Ava.
            </p>
            <p data-reveal>
              Ava is my daughter. She lives with scoliosis,{" "}
              <a href="https://www.ehlers-danlos.com/heds-diagnostic-checklist/" target="_blank" rel="noopener noreferrer" className={extLink}>hEDS</a>,{" "}
              <a href="https://www.dysautonomiainternational.org/page.php?ID=30" target="_blank" rel="noopener noreferrer" className={extLink}>POTS</a>, and{" "}
              <a href="https://tmsforacure.org/overview/mast-cell-activation-syndromes/" target="_blank" rel="noopener noreferrer" className={extLink}>MCAS</a>.
              {" "}Mostly invisible conditions that shape her daily life, from chronic pain and subluxating joints to extreme fatigue.
            </p>
            <p data-reveal>
              ZebraThrive wasn't born in a boardroom. It was born from my relentless search for something she could actually tolerate. Built to be tolerable and carefully checked, not a quick fix.
            </p>
          </div>
        </div>

        {/* PHOTO: mobile sits mid-story; desktop spans both rows on the left. */}
        <div className="md:col-start-1 md:col-span-6 md:row-start-1 md:row-span-2 md:self-center">
          <figure className="relative pl-3 pt-3 md:pl-5 md:pt-5">
            <div aria-hidden="true" data-reveal="fade" className="absolute left-0 top-0 right-3 bottom-3 md:right-5 md:bottom-5 rounded-[var(--radius-media)] border border-[#B36B4D]/30" />
            <div className="zt-reveal relative rounded-[var(--radius-media)]">
              <div className="zt-drift aspect-[3/2] overflow-hidden rounded-[var(--radius-media)] bg-[#DED9D0]">
                <img
                  src="/images/ken-and-ava.webp"
                  srcSet="/images/ken-and-ava-600.webp 600w, /images/ken-and-ava.webp 1153w"
                  sizes="(max-width: 767px) 92vw, 45vw"
                  alt="Ken Chapman, founder of ZebraThrive, with his daughter Ava"
                  width={1153}
                  height={768}
                  className="block h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {/* Quote card: overlaps the photo corner on desktop, sits below it on phones. Static. */}
            <blockquote className="zt-float relative mx-auto mt-6 w-[92%] max-w-[340px] rounded-[var(--radius-card)] bg-[#FBF9F5] p-6 shadow-[var(--zt-shadow-md)] md:absolute md:mt-0 md:-bottom-10 md:-right-6 md:w-[70%] md:max-w-[300px]">
              <p className="font-serif italic text-base md:text-lg leading-relaxed text-[#3D3733]">
                "If it's not good enough for Ava, it's not good enough for you. And it's not going in."
              </p>
              <div className="mt-4 h-[2px] w-12 bg-[#B36B4D]" aria-hidden="true" />
            </blockquote>
          </figure>
        </div>

        {/* B: close + action */}
        <div className="md:col-start-7 md:col-span-6 md:row-start-2">
          <p data-reveal className="max-w-[38rem] text-lg font-bold leading-relaxed text-[#3D3733]">
            We couldn't find what she needed. So we created it. A system designed to be tolerable and honest about what's inside.
          </p>

          <div data-reveal style={{ "--d": "150ms" } as CSSProperties} className="mt-10 flex flex-col gap-10">
            <Link href="/ingredients" className="btn-secondary group self-start w-full sm:w-auto">
              Explore Our Ingredients
              <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
            </Link>

            <p className="flex max-w-md items-start gap-4 font-serif text-base md:text-lg italic leading-relaxed text-[#3D3733]">
              <Heart className="mt-1 h-5 w-5 flex-shrink-0 fill-[#B36B4D] text-[#B36B4D]" aria-hidden="true" />
              "If you or someone you love is a Zebra, welcome to the herd."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
