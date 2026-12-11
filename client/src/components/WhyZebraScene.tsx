/* client/src/components/WhyZebraScene.tsx
 *
 * PX-J2 pinned layered scene (parallax-depth-guide file 05).
 * Two tone-on-tone stripe planes live inside a framed block behind the quote,
 * drawn at 1:1 pixel scale (about 20% smaller than the old full-bleed cover).
 * Pin 150% of the viewport, gentle drift inside the frame. Copy is static and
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
      const frame = scene.querySelector('.frame') as HTMLElement;
      const h = () => frame.offsetHeight;
      const q = (s: string) => scene.querySelector(s);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: scene, start: 'top top', end: '+=150%', pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: PIN_PRIORITY.whyZebra },
        defaults: { ease: 'none' },
      });
      // gentle drift (L1-L2): the coat slides slowly, the nearer layer a little faster; copy stays still
      tl.fromTo(q('[data-plane="far"]'), { y: 0 }, { y: () => h() * 0.10 * k, duration: 1 }, 0)
        .fromTo(q('[data-plane="mid"]'), { y: 0, scale: 1 }, { y: () => h() * 0.18 * k, scale: 1.04, duration: 1 }, 0);
      schedulePinRefresh();
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="scene" aria-labelledby="why-zebra-h2">
      <div className="stage" ref={stageRef} data-plx-stage data-plx-pinned>
        <div className="copy">
          <span className="inline-block text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-[#E8A985] mb-5">
            The Origin of the Name
          </span>
          <h2 id="why-zebra-h2" data-plx-guard className="font-serif font-bold text-[#F4F2ED] text-4xl md:text-6xl mb-5 leading-tight">
            Why <span className="italic">"Zebra"</span>?
          </h2>
          <p className="text-base md:text-lg text-[#F4F2ED]/80 mb-10">
            The Zebra is the mascot for <span className="font-bold text-[#F4F2ED]">rare conditions</span>.
          </p>
          <div className="frame">
            {/* tone-on-tone zebra coat, like the stripes on the label: a shade lighter than the green */}
            <div data-plane="far"><img src="/images/plx/zebra-far.webp" alt="" width={1600} height={1000} loading="lazy" /></div>
            <div data-plane="mid"><img src="/images/plx/zebra-mid.webp" alt="" width={1600} height={1000} loading="lazy" /></div>
            <blockquote className="font-serif text-2xl md:text-4xl leading-snug text-[#F4F2ED] max-w-3xl mx-auto [text-wrap:balance]">
              Medical schools teach, <span className="italic">"When you hear hoofbeats, think horses,"</span>{' '}
              <span className="text-[#EDB696] italic">but sometimes, it's a Zebra.</span>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
