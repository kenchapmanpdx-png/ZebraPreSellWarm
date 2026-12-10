/* client/src/components/WhyZebraScene.tsx
 *
 * PX-J2 pinned layered scene + depth of field (parallax-depth-guide file 05).
 * Three stripe planes (far, mid, near) on the brand forest green. The near
 * stripes start soft and sharpen as they approach (wide fine-pointer screens only).
 * Pin 150% of the viewport (playbook cap 150-200%). Copy is static at z 10 and
 * readable at every scroll position. Rest frame (reduced motion, tier B/C,
 * no JS) = the same composition without movement.
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
        scrollTrigger: { trigger: scene, start: 'top top', end: '+=150%', pin: true, scrub: true, invalidateOnRefresh: true },
      });
      tl.fromTo(q('[data-plane="far"]'), { y: 0 }, { y: () => h() * 0.24 * k, ease: 'none' }, 0)
        .fromTo(q('[data-plane="mid"]'), { y: 0 }, { y: () => h() * 0.12 * k, ease: 'none' }, 0)
        .fromTo(q('[data-plane="near"]'), { y: 0, scale: 1 }, { y: () => h() * -0.24 * k, scale: 1.08, ease: 'none' }, 0);
      if (wide) tl.fromTo(q('[data-plane="near"] img'), { filter: 'blur(6px)' }, { filter: 'blur(0px)', ease: 'none', duration: 0.5 }, 0);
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
