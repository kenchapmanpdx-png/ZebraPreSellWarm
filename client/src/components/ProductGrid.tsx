/* client/src/components/ProductGrid.tsx
 *
 * Three-SKU lineup for v8.0: AM Capsules, PM Capsules, Daily Powder.
 * Cards describe what each part of the system DOES for the patient (not
 * specific ingredients - those live on the deep-dive pages). The full
 * system is one product; CTAs reflect that.
 */
import { ArrowRight, Sun, Moon, Droplets } from "lucide-react";
import { Link } from "wouter";
import type { CSSProperties } from "react";

export default function ProductGrid() {
  const products = [
    {
      id: "am",
      title: "AM Capsules",
      subtitle: "Morning Foundation",
      description: "Three morning capsules carry most of the B vitamins (benfotiamine, niacinamide, P5P, R5P, methylfolate, B12), vitamin D3 and K2, and the essential minerals copper and manganese. Pine bark, grape seed, and zinc carnosine are split between the AM and PM capsules.",
      icon: <Sun className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
      benefits: [
        "B vitamins for normal energy metabolism",
        "Methylfolate and B12 for normal methylation",
        "Copper and manganese, essential minerals whose main food sources restricted diets often cut",
      ],
    },
    {
      id: "pm",
      title: "PM Capsules",
      subtitle: "Evening Routine",
      description: "Three evening capsules carry nicotinamide riboside (NR), L-theanine, pantothenic acid, biotin, selenium, boron, and molybdenum. Pine bark, grape seed, and zinc carnosine are split between the AM and PM capsules.",
      icon: <Moon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
      benefits: [
        "L-theanine, studied in small trials for evening relaxation and sleep quality",
        "Zinc carnosine to support the lining of the gut, studied in small human trials",
        "NR, a form of vitamin B3 that raises NAD+ levels in human studies",
      ],
    },
    {
      id: "powder",
      title: "Daily Powder",
      subtitle: "The Gram-Scale Ingredients",
      description: "Some ingredients are studied at doses too large for a few capsules. The powder carries magnesium, vitamin C, taurine, PEA, quercetin phytosome, and chlorogenic acid: about 6.8 g a day in an AM and a PM scoop, mixed into water.",
      icon: <Droplets className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
      benefits: [
        "Vitamin C for normal collagen formation",
        "PEA and Quercefit quercetin phytosome, with the evidence level stated on each ingredient page",
        "Titratable from a sprinkle for sensitive starts",
      ],
    }
  ];

  return (
    <section id="waitlist" aria-labelledby="system-heading" className="bg-[#F2F0EA] px-5 md:px-8 py-24 md:py-32">
      <div className="max-w-7xl mx-auto">
        {/* Header: claim left, scope note right */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-16 items-end">
          <h2 id="system-heading" data-reveal className="md:col-span-7 zt-h2 font-serif font-bold text-[#3D3733]">
            How the AM capsules, PM capsules and Daily Powder <span className="text-[#B36B4D] italic font-normal">work together</span>
          </h2>
          <p data-reveal style={{ "--d": "140ms" } as CSSProperties} className="md:col-span-5 text-lg leading-relaxed text-[#5D5752]">
            AM capsules, PM capsules, and the Daily Powder are designed to be taken together and are not sold separately.
          </p>
        </div>

        {/* The day, in three rows. Ingredient copy: motion-exempt, static. */}
        <ol data-reveal-stagger="160" className="mt-14 border-t border-[color:var(--zt-line-2)]">
          {products.map((product) => (
            <li key={product.id} data-reveal className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10 border-b border-[color:var(--zt-line-2)] py-10 md:py-12">
              <div className="md:col-span-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B36B4D]/10 text-[#8F5238]" aria-hidden="true">
                  {product.icon}
                </span>
                <h3 className="mt-4 zt-h3 font-serif font-bold text-[#3D3733]">{product.title}</h3>
                <p className="mt-1 text-sm font-semibold text-[#6B655F]">{product.subtitle}</p>
              </div>
              <p className="md:col-span-5 text-base leading-relaxed text-[#5D5752] max-w-[38rem]">
                {product.description}
              </p>
              <div className="md:col-span-4">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#8F5238]">Key ingredients</p>
                <ul className="mt-3 space-y-2.5">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-[0.9375rem] leading-snug text-[#3D3733]">
                      <span className="mt-[0.55em] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#B36B4D]" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        {/* Single unified CTA for the full system */}
        <div data-reveal className="mt-14 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Link href="/#hero-waitlist-email" className="btn-primary group">
            Reserve the Full System
            <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
          </Link>
          <p className="text-sm text-[#5D5752]">
            One waitlist for all three components. No partial reservations.
          </p>
        </div>
      </div>
    </section>
  );
}
