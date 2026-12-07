/* client/src/hooks/useMotionOK.ts
 *
 * Reads the single motion flag (<html data-motion>, set by
 * /js/motion-pref.js before first paint). Returns false on the server and on
 * the first client render so hydration matches the static prerender, then
 * syncs. Every JS motion engine (framer MotionConfig, GSAP) reads this, so
 * CSS and JS never disagree (Playbook §25.4).
 */
import { useEffect, useState } from "react";

export type MotionPref = "system" | "reduce" | "full";

const readFlag = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.motion === "full" &&
  document.documentElement.dataset.tier !== "c";

export function useMotionOK(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const sync = () => setOk(readFlag());
    sync();
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    // motion-pref.js updates the attribute on these events; read it after.
    const later = () => window.setTimeout(sync, 0);
    window.addEventListener("motion-pref-change", later);
    mq?.addEventListener?.("change", later);
    return () => {
      window.removeEventListener("motion-pref-change", later);
      mq?.removeEventListener?.("change", later);
    };
  }, []);
  return ok;
}

export function readMotionPref(): MotionPref {
  try {
    const v = localStorage.getItem("zt-motion");
    return v === "reduce" || v === "full" ? v : "system";
  } catch {
    return "system";
  }
}

export function setMotionPref(pref: MotionPref) {
  try {
    if (pref === "system") localStorage.removeItem("zt-motion");
    else localStorage.setItem("zt-motion", pref);
  } catch {
    /* storage blocked: the flag still follows the OS setting */
  }
  window.dispatchEvent(new Event("motion-pref-change"));
}
