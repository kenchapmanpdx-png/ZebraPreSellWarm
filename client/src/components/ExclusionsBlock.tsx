/* client/src/components/ExclusionsBlock.tsx
 *
 * Homepage callout for the v7.8 prohibited-excipient list.
 *
 * Design intent (revised 2026-05-10):
 *   - Universal "no" symbol (Ban) instead of strikethrough + X, so the
 *     refused-list semantics read at a glance.
 *   - No line-through on text; the icon carries the prohibition meaning.
 *   - Pill text stays clean and readable.
 */
import { Link } from "wouter";
import { Ban, ArrowRight } from "lucide-react";

const EXCLUDED = [
  "Citric acid",
  "Magnesium stearate",
  "Titanium dioxide",
  "Carrageenan",
  "Gelatin",
  "FD&C dyes",
  "Artificial flavors",
  "Soy derivatives",
];
// "Corn derivatives" removed 2026-10-07: the vitamin D3 arrives on ~17 mg
// maltodextrin whose source is unconfirmed. Restore (and the "eight" copy
// below back to "nine") once the manufacturer confirms a non-corn source.

export default function ExclusionsBlock() {
  return (
    <section aria-labelledby="exclusions-heading" className="bg-[#EBE8E1] px-5 md:px-8 py-24 md:py-36">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-x-16 gap-y-10 md:gap-y-14">
        <h2 id="exclusions-heading" data-reveal className="md:col-span-9 zt-h2 font-serif font-bold text-[#0F2A22]">
          Eight excipients ZebraThrive leaves out, and why
        </h2>
        <div className="md:col-span-6">
          <div data-reveal data-reveal-stagger="120" className="space-y-4 max-w-[38rem] text-base md:text-lg leading-relaxed text-[#3D3733]">
            <p>
              If you have reacted to a supplement, you may have been <em>right</em> about the reaction and still unsure of the cause: it can be worth checking the inactive ingredients as well as the active one. Excipients are the inactive ingredients packed around the active - fillers, binders, coatings, flow agents. Excipients are chosen mainly to make manufacturing work, not to suit a sensitive gut.
            </p>
            <p>
              If a magnesium supplement has not agreed with you, the form, the dose and the other ingredients can all play a part, so it helps to check the full ingredient list. The same goes for vitamin C products that also contain citric acid: check the full ingredient list. These eight are excipients that people in our community often say they avoid, so we do not add them. For citric acid, soy and carrageenan, we are still confirming with suppliers that none arrives with a raw material or in the capsule shells.
            </p>
          </div>
        </div>

        <div className="md:col-span-6 md:pt-1">
          {/* Refused list. Universal "no" symbol carries the meaning; static (exempt zone). */}
          <ul aria-label="Excipients left out" data-reveal-stagger="70" className="grid grid-cols-1 sm:grid-cols-2 border-t border-[color:var(--zt-line-2)] sm:gap-x-8">
            {EXCLUDED.map((item) => (
              <li
                key={item}
                data-reveal="scale"
                className="flex min-h-[64px] items-center gap-3.5 border-b border-[color:var(--zt-line-2)] py-4"
              >
                <Ban className="h-5 w-5 flex-shrink-0 text-[#B42318]" strokeWidth={2.25} aria-hidden="true" />
                <span className="font-serif text-xl font-bold text-[#0F2A22]">{item}</span>
              </li>
            ))}
          </ul>

          <p data-reveal className="mt-10 max-w-[34rem] font-serif text-lg md:text-xl italic leading-relaxed text-[#3D3733]">
            Every excipient and every active in the formula had to survive one question: would a zebra react to this?
          </p>

          <Link href="/excipients" className="zt-link group mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm uppercase tracking-[0.12em]">
            Why each excipient is excluded
            <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
