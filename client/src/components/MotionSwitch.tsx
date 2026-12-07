/* client/src/components/MotionSwitch.tsx
 *
 * Site-level motion control (Playbook §25.5, WCAG 2.3.3). Three states so the
 * OS setting is never orphaned: Follow system / Reduce / Full. Writes
 * localStorage, then fires "motion-pref-change"; /js/motion-pref.js updates
 * <html data-motion>, which CSS and every JS engine read.
 */
import { useEffect, useState } from "react";
import { readMotionPref, setMotionPref, type MotionPref } from "@/hooks/useMotionOK";

const OPTIONS: { value: MotionPref; label: string }[] = [
  { value: "system", label: "Follow system" },
  { value: "reduce", label: "Reduce" },
  { value: "full", label: "Full" },
];

export default function MotionSwitch() {
  const [pref, setPref] = useState<MotionPref>("system");
  useEffect(() => setPref(readMotionPref()), []);

  return (
    <div role="group" aria-labelledby="motion-switch-label" className="flex flex-wrap items-center gap-3">
      <span id="motion-switch-label" className="text-[11px] uppercase tracking-widest text-[#EBE8E1]/75">
        Motion
      </span>
      <div className="inline-flex rounded-full border border-white/25 p-1">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={pref === o.value}
            onClick={() => {
              setPref(o.value);
              setMotionPref(o.value);
            }}
            className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition-colors duration-300 ease-brand ${
              pref === o.value ? "bg-[#EBE8E1] text-[#0F2A22]" : "text-[#EBE8E1]/80 hover:text-white"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
