/* client/src/components/ProductGrid.tsx
 *
 * Three-SKU lineup for v8.0: AM Capsules, PM Capsules, Daily Powder.
 * Cards describe what each part of the system DOES for the patient (not
 * specific ingredients - those live on the deep-dive pages). The full
 * system is one product; CTAs reflect that.
 */
import React, { useRef } from "react";
import { motion } from "framer-motion";
import { useTilt } from "@/hooks/useTilt";
import { ArrowRight, Sun, Moon, Droplets } from "lucide-react";
import { Link } from "wouter";

export default function ProductGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  useTilt(gridRef);
  const bottleImg: Record<string, { src: string; w: number; h: number; f: string }> = {
    am: { src: "/images/plx/bottle-am.webp", w: 284, h: 566, f: "14px" },
    pm: { src: "/images/plx/bottle-pm.webp", w: 283, h: 566, f: "22px" },
    powder: { src: "/images/plx/bottle-powder.webp", w: 353, h: 621, f: "14px" },
  };
  const products = [
    {
      id: "am",
      tag: "AM CAPSULES",
      title: "AM Capsules",
      subtitle: "Morning Foundation",
      description: "Three morning capsules carry most of the B vitamins (benfotiamine, niacinamide, P5P, R5P, methylfolate, B12), vitamin D3 and K2, and the essential minerals copper and manganese. Pine bark, grape seed, and zinc carnosine are split between the AM and PM capsules.",
      icon: <Sun className="w-6 h-6 text-[#B36B4D]" aria-hidden="true" />,
      benefits: [
        "B vitamins for normal energy metabolism",
        "Methylfolate and B12 for normal methylation",
        "Copper and manganese, essential minerals whose main food sources restricted diets often cut",
      ],
      gradient: "from-orange-100/50 to-white/50"
    },
    {
      id: "pm",
      tag: "PM CAPSULES",
      title: "PM Capsules",
      subtitle: "Evening Routine",
      description: "Three evening capsules carry nicotinamide riboside (NR), L-theanine, pantothenic acid, biotin, selenium, boron, and molybdenum. Pine bark, grape seed, and zinc carnosine are split between the AM and PM capsules.",
      icon: <Moon className="w-6 h-6 text-indigo-600" aria-hidden="true" />,
      benefits: [
        "L-theanine, studied in small trials for evening relaxation and sleep quality",
        "Zinc carnosine to support the lining of the gut, studied in small human trials",
        "NR, a form of vitamin B3 that raises NAD+ levels in human studies",
      ],
      gradient: "from-indigo-100/50 to-white/50"
    },
    {
      id: "powder",
      tag: "DAILY POWDER",
      title: "Daily Powder",
      subtitle: "The Gram-Scale Ingredients",
      description: "Some ingredients are studied at doses too large for a few capsules. The powder carries magnesium, vitamin C, taurine, PEA, quercetin phytosome, and chlorogenic acid: about 6.8 g a day in an AM and a PM scoop, mixed into water.",
      icon: <Droplets className="w-6 h-6 text-emerald-700" aria-hidden="true" />,
      benefits: [
        "Vitamin C for normal collagen formation",
        "PEA and Quercefit quercetin phytosome, with the evidence level stated on each ingredient page",
        "Titratable from a sprinkle for sensitive starts",
      ],
      gradient: "from-emerald-100/50 to-white/50"
    }
  ];

  return (
    <section id="waitlist" className="py-24 px-6 bg-[#F2F0EA] relative overflow-clip">

      {/* Editorial Header */}
      <div className="max-w-7xl mx-auto mb-20 text-center relative z-10">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-[#8F5238] font-bold uppercase tracking-[0.4em] text-[10px] mb-4"
        >
          The System
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-serif font-bold text-[#3D3733] mb-4"
        >
          How the AM capsules, PM capsules and Daily Powder <span className="text-[#B36B4D] italic">work together</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-[#5D5752] text-base md:text-lg font-medium max-w-2xl mx-auto leading-relaxed"
        >
          AM capsules, PM capsules, and the Daily Powder are designed to be taken together and are not sold separately.
        </motion.p>
      </div>

      <div ref={gridRef} className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15, duration: 0.8 }}
            viewport={{ once: true }}
            className="group relative flex flex-col h-full"
          >
            <div data-tilt className={`tilt h-full rounded-[2.5rem] bg-gradient-to-b ${product.gradient} backdrop-blur-xl border border-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] transition-all duration-500 overflow-hidden flex flex-col p-2`}>
              <span className="glare" aria-hidden="true" />

              <div className="float-frame relative h-72 w-full bg-gradient-to-b from-[#F4F2ED] to-[#E4DED3] rounded-[2rem] flex items-end justify-center pb-6 overflow-clip" style={{ ['--f' as string]: bottleImg[product.id].f } as React.CSSProperties}>
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-2/3 h-6 rounded-[50%] bg-black/15 blur-md" aria-hidden="true" />
                <img
                  src={bottleImg[product.id].src}
                  alt={`ZebraThrive ${product.title}`}
                  width={bottleImg[product.id].w}
                  height={bottleImg[product.id].h}
                  loading="lazy"
                  className="relative h-[82%] w-auto object-contain drop-shadow-[0_18px_22px_rgba(15,42,34,0.25)]"
                />
                <div className="absolute top-6 left-6 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-sm">
                  {product.icon}
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#3D3733]">{product.tag}</span>
                </div>
              </div>

              <div className="p-8 flex flex-col flex-grow">
                <div className="mb-4">
                  <h3 className="text-2xl font-serif font-bold text-[#3D3733] leading-tight group-hover:text-[#B36B4D] transition-colors">
                    {product.title}
                  </h3>
                  <p className="text-[10px] font-bold text-[#6B655F] uppercase tracking-widest mt-1">
                    {product.subtitle}
                  </p>
                </div>

                <p className="text-[#5D5752] text-sm leading-relaxed mb-6 font-medium">
                  {product.description}
                </p>

                <div className="mt-auto space-y-3 pt-4 border-t border-[#3D3733]/10">
                  <p className="text-[9px] font-black text-[#8F5238] uppercase tracking-[0.2em]">Key ingredients</p>
                  {product.benefits.map((b) => (
                    <div key={b} className="flex items-start gap-3 text-xs text-[#3D3733] font-medium leading-snug">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#B36B4D] flex-shrink-0 mt-1.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Single unified CTA for the full system */}
      <div className="max-w-7xl mx-auto mt-16 text-center relative z-10">
        <Link
          href="/#hero-waitlist-email"
          className="inline-flex items-center justify-center gap-3 px-6 sm:px-10 py-4 sm:py-5 rounded-2xl bg-[#0F2A22] text-white font-bold uppercase tracking-wide sm:tracking-[0.2em] text-xs sm:text-sm hover:bg-[#B36B4D] transition-all shadow-xl hover:scale-[1.02]"
        >
          Reserve the Full System
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <p className="mt-4 text-xs text-[#6B655F] font-medium">
          One waitlist for all three components. No partial reservations.
        </p>
      </div>

    </section>
  );
}
