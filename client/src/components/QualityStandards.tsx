/* client/src/components/QualityStandards.tsx
 *
 * Manufacturing integrity. Editorial split: claim on the left, a ruled list
 * on the right (no icon-tile card grid, §20.0 #5). Compliance copy: motion-
 * exempt zone, renders static.
 */
import { ShieldCheck, Microscope, Factory } from "lucide-react";

const standards = [
  {
    title: "cGMP Manufacturing",
    desc: "Made by a contract manufacturer operating under FDA's dietary supplement manufacturing rule (21 CFR Part 111), with incoming quality control on every ingredient lot.",
    Icon: Factory,
  },
  {
    title: "Lot-Verified Ingredients",
    desc: "Before production, each ingredient lot will be checked against its Certificate of Analysis and the specifications written into our purchase order.",
    Icon: ShieldCheck,
  },
  {
    title: "Finished-Batch Testing",
    desc: "Before release, each finished batch will go through our manufacturer's finished-product testing.",
    Icon: Microscope,
  },
];

export default function QualityStandards() {
  return (
    <section id="quality" aria-labelledby="quality-heading" className="bg-[#F2F0EA] px-5 md:px-8 py-24 md:py-32 scroll-mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
        <div className="md:col-span-5">
          <h2 id="quality-heading" data-reveal="left" className="zt-h2 font-serif font-bold text-[#3D3733]">
            Every ingredient lot will be verified{" "}
            <span className="text-[#B36B4D] italic font-normal">against its Certificate of Analysis.</span>
          </h2>

          <p data-reveal className="mt-10 flex items-center gap-5 border-t border-[color:var(--zt-line-2)] pt-6 max-w-[26rem]">
            <span className="font-serif text-5xl italic font-bold leading-none text-[#8F5238]">0</span>
            <span className="text-sm leading-relaxed text-[#5D5752]">
              <span className="block font-bold text-[#3D3733]">Artificial dyes.</span>
              Designed around the excipients sensitive systems react to.
            </span>
          </p>
        </div>

        <ul data-reveal-stagger="140" className="md:col-span-7 md:pt-2 border-t border-[color:var(--zt-line-2)]">
          {standards.map(({ title, desc, Icon }) => (
            <li key={title} data-reveal="right" className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-[color:var(--zt-line-2)] py-7 md:py-8">
              <Icon className="mt-1 h-6 w-6 text-[#8F5238]" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <h3 className="zt-h3 font-serif font-bold text-[#3D3733]">{title}</h3>
                <p className="mt-2 max-w-[40rem] text-base leading-relaxed text-[#5D5752]">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
