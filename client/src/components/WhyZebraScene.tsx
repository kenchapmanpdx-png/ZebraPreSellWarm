/* client/src/components/WhyZebraScene.tsx
 *
 * PX-J2 pinned layered scene + depth of field (parallax-depth-guide file 05).
 * Three stripe planes (far, mid, near) on the brand forest green. The near
 * stripes start soft and sharpen as they approach (wide fine-pointer screens only).
 * Pin 250% of the viewport (over-the-top deviation; playbook cap 150-200%). Copy is static at z 10 and
 * readable at every scroll position. Rest frame (reduced motion, tier B/C,
 * no JS) = the same composition without movement.
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PIN_PRIORITY, schedulePinRefresh } from '@/lib/pinRefresh';

export default function WhyZebraScene() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = stageRef.current;
    if (!scene || typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    const tier = document.documentElement.dataset.tier || 'A';
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (tier !== 'A') return;
      const wide = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
      const k = wide ? 1 : 0.42;                       // phones: L1 (planes not art-directed for portrait)
      const h = () => scene.offsetHeight;
      const q = (s: string) => scene.querySelector(s);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: scene, start: 'top top', end: '+=250%', pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: PIN_PRIORITY.whyZebra },
        defaults: { ease: 'none' },
      });
      // L3 peak (over-the-top deviation): far 48%, mid 24%, near -48% of stage height
      tl.fromTo(q('[data-plane="far"]'), { y: 0, rotation: 0, scale: 1 }, { y: () => h() * 0.48 * k, rotation: wide ? -7 : 0, scale: 1.18, duration: 1 }, 0)
        .fromTo(q('[data-plane="mid"]'), { y: 0, rotation: 0 }, { y: () => h() * 0.24 * k, rotation: wide ? 4 : 0, duration: 1 }, 0)
        .fromTo(q('[data-plane="near"]'), { y: 0, scale: 1 }, { y: () => h() * -0.48 * k, scale: 1.2, duration: 1 }, 0);
      // Curtain: near stripes start pushed wide, sweep in to frame the quote, then part again
      if (wide) {
        const near = q('[data-plane="near"] img');
        tl.fromTo(near, { filter: 'blur(10px)', scaleX: 1.6 }, { filter: 'blur(0px)', scaleX: 1, duration: 0.45 }, 0)
          .to(near, { scaleX: 1.9, filter: 'blur(6px)', duration: 0.35 }, 0.65);
      }
      // quote lines lift in depth, but stay fully readable (opacity 1, guard)
      tl.fromTo(q('.copy'), { scale: 0.94 }, { scale: 1.04, duration: 1 }, 0);
      schedulePinRefresh();
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="scene" aria-labelledby="why-zebra-h2">
      <div className="stage" ref={stageRef} data-plx-stage data-plx-pinned>
        <div data-plane="far"><img src="/images/plx/stripes-far.svg" alt="" width={1600} height={1000} loading="lazy" /></div>
        <div data-plane="mid"><img src="/images/plx/stripes-mid.svg" alt="" width={1600} height={1000} loading="lazy" /></div>
        <div data-plane="near"><img src="/images/plx/stripes-near.svg" alt="" width={1600} height={1000} loading="lazy" /></div>
        <div className="copy">
          <span className="inline-block text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-[#E8A985] mb-5">
            The Origin of the Name
          </span>
          <h2 id="why-zebra-h2" data-plx-guard className="font-serif font-bold text-[#F4F2ED] text-4xl md:text-6xl mb-5 leading-tight">
            Why <span className="italic">"Zebra"</span>?
          </h2>
          <p className="text-base md:text-lg text-[#F4F2ED]/80 mb-8">
            The Zebra is the mascot for <span className="font-bold text-[#F4F2ED]">rare conditions</span>.
          </p>
          <blockquote className="font-serif text-2xl md:text-4xl leading-snug text-[#F4F2ED] max-w-3xl mx-auto [text-wrap:balance]">
            Medical schools teach, <span className="italic">"When you hear hoofbeats, think horses,"</span>{' '}
            <span className="text-[#EDB696] italic">but sometimes, it's a Zebra.</span>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
