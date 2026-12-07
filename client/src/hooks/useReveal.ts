/* client/src/hooks/useReveal.ts
 *
 * Scroll-triggered reveals for [data-reveal] elements.
 * Safe by construction (Playbook §27.1, #57):
 * - Prerender / no-JS / reduced motion: nothing is hidden.
 * - Under data-motion="full", only elements still BELOW the fold get the
 *   hidden start class (zt-pre); the observer removes it as they enter.
 * - Switching motion off removes every start class at once.
 * Variants: data-reveal="up" (default) | "left" | "right" | "scale" | "fade".
 * Stagger: data-reveal-stagger on a parent gives each [data-reveal] child
 * an increasing --d delay.
 */
import { useEffect } from "react";
import { useMotionOK } from "./useMotionOK";

export function useReveal(deps: unknown[] = []) {
  const motionOK = useMotionOK();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!motionOK || typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.remove("zt-pre"));
      return;
    }
    // Phones stack items vertically, so a stagger only adds wait: skip it there.
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    if (!narrow) document.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((parent) => {
      const step = Number(parent.dataset.revealStagger) || 90;
      parent.querySelectorAll<HTMLElement>(":scope [data-reveal]").forEach((child, i) => {
        child.style.setProperty("--d", `${Math.min(i * step, 200)}ms`);
      });
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.remove("zt-pre");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px 6% 0px", threshold: 0 }
    );
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add("zt-pre");
        io.observe(el);
      }
    });
    return () => {
      io.disconnect();
      els.forEach((el) => el.classList.remove("zt-pre"));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionOK, ...deps]);
}
