/* client/src/components/CollagenScienceSection.tsx */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Zap,
  FlaskConical,
  Factory,
  ChevronDown,
  RefreshCcw,
  Dna,
  Battery,
  Brain,
  Heart,
  Pill,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import ViciousCycle from '@/components/ViciousCycle';

export default function CollagenScienceSection() {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const pathways = [
    {
      id: 'mmp-inhibition',
      icon: Shield,
      title: "Collagen-Degrading Enzymes",
      subtitle: "MMPs (Lab Research)",
      summary: "Your body has enzymes (MMPs) that act like a shredder. Some of our ingredients have been studied in lab research for effects on these enzymes.",
      problem: "Collagen turnover is a balance between breakdown and building.",
      solution: "We include compounds that have been studied in lab research for effects on several of these enzymes.",
      mechanisms: [
        { name: "MMP-1", role: "Cuts the main collagen fibers", ingredients: ["Pine Bark Extract", "Grape Seed Extract"] },
        { name: "MMP-9", role: "Released and activated by mast cells", ingredients: ["Pine Bark Extract", "Grape Seed Extract"] }
      ],
      keyInsight: "Pine bark and grape seed procyanidins are converted by gut bacteria into valerolactone metabolites, which reduced MMP-9 release from immune cells in lab studies."
    },
    {
      id: 'transcription',
      icon: Dna,
      title: "Inflammation Signaling",
      subtitle: "NF-kB and AP-1",
      summary: "Pine bark and PEA have been studied in lab research for effects on NF-kB, a signal that helps switch on MMP production.",
      problem: "Ongoing inflammation can increase the signals that switch on MMP production.",
      solution: "We include ingredients studied in lab research for effects on the signals that control MMP production.",
      mechanisms: [
        { name: "NF-kB Pathway", role: "Master inflammatory switch", ingredients: ["PEA", "Pine Bark Extract"] },
        { name: "AP-1 Pathway", role: "Stress-response transcription factor", ingredients: ["Pine Bark Extract"] }
      ],
      keyInsight: "In a small lab study, blood from volunteers who took a pine bark extract reduced inflammatory signaling in immune cells."
    },
    {
      id: 'vicious-cycle',
      icon: RefreshCcw,
      title: "Collagen and Mast Cell Research",
      subtitle: "Matrikine/DAMP Cycle",
      summary: "Collagen fragments can trigger mast cells, which release more enzymes. Several of our ingredients have been studied in lab research at different points of this process.",
      problem: "Lab research suggests a possible loop: collagen fragments can activate mast cells, and mast cell enzymes can activate collagen-degrading enzymes.",
      solution: "We include ingredients studied in lab research on signaling pathways and mast cells.",
      mechanisms: [
        { name: "Mast Cell Signaling", role: "Studied in lab research for effects on mast cell mediator release", ingredients: ["PEA"] }
      ],
      keyInsight: "Some researchers have proposed that collagen breakdown products and inflammation may feed each other."
    },
    {
      id: 'synthesis',
      icon: Factory,
      title: "Support Normal Collagen Formation",
      subtitle: "Collagen Synthesis",
      summary: "Vitamin C supports normal collagen formation. It is the cofactor the body uses to stabilize new collagen.",
      problem: "Collagen formation depends on vitamin C as a cofactor.",
      solution: "Buffered sodium ascorbate, 1,000 mg of vitamin C a day.",
      mechanisms: [
        { name: "Hydroxylation", role: "Vitamin C stabilizes the collagen helix", ingredients: ["Vitamin C (Sodium Ascorbate)"] }
      ],
      keyInsight: "Without vitamin C, collagen cannot form a stable triple helix."
    },
    {
      id: 'fibroblasts',
      icon: Zap,
      title: "Energy Nutrients",
      subtitle: "B Vitamins and NR",
      summary: "We include B vitamins and NR, which support normal energy metabolism, and vitamin C, which is part of the body's antioxidant defenses.",
      problem: "",
      solution: "B-vitamins and NR support normal cellular energy metabolism, and vitamin C supports the body's antioxidant defenses.",
      mechanisms: [
        { name: "NAD+ / Mitochondrial Fuel", role: "Fuels ATP synthesis", ingredients: ["Nicotinamide Riboside", "Benfotiamine", "R5P"] },
        { name: "Antioxidant Defense", role: "Part of the body's antioxidant defenses", ingredients: ["Vitamin C"] }
      ],
      keyInsight: "NR is in the PM capsule, taken once a day."
    },
    {
      id: 'mitochondria',
      icon: Battery,
      title: "Power the Cells",
      subtitle: "Mitochondrial ETC",
      summary: "Most cells rely on mitochondria for energy. We include cofactors used at several steps of energy production.",
      problem: "Without cellular energy, nothing else works properly.",
      solution: "Provide the B-vitamin cofactors that mitochondrial energy production depends on.",
      mechanisms: [
        { name: "Complex I/II", role: "FMN and FAD cofactors for electron transport", ingredients: ["R5P"] },
        { name: "Pyruvate Dehydrogenase", role: "Thiamine-dependent entry into the Krebs cycle", ingredients: ["Benfotiamine"] },
        { name: "NAD+ Regeneration", role: "Fuel for the system", ingredients: ["Nicotinamide Riboside", "Niacinamide"] }
      ],
      keyInsight: "Benfotiamine is a form of vitamin B1 that raises blood thiamine levels more than standard thiamine; the gain in the active form inside red blood cells is about twofold."
    },
    {
      id: 'mast-cells',
      icon: FlaskConical,
      title: "Mast Cell Research",
      subtitle: "Mast Cell Pathways",
      summary: "Several ingredients have been studied in lab research for effects on mast cells.",
      problem: "Mast cells release mediators, including enzymes that can affect connective tissue.",
      solution: "In lab research, PEA has been studied for effects on mast cell signaling. These effects have not been confirmed in people.",
      mechanisms: [
        { name: "PPAR-alpha Activation", role: "Studied in lab research for effects on mast cell mediator release", ingredients: ["PEA (Micronized)"] }
      ],
      keyInsight: "These are lab findings. None has been confirmed in people at the amounts in this formula."
    },
    {
      id: 'histamine',
      icon: Pill,
      title: "Histamine Metabolism",
      subtitle: "Clearance Pathways",
      summary: "We include B-vitamins involved in methylation, which the body uses in normal histamine metabolism.",
      problem: "Histamine is broken down by DAO in the gut and by HNMT inside cells.",
      solution: "Methylation B-vitamins support the body's supply of SAM, which HNMT uses.",
      mechanisms: [
        { name: "Methylation", role: "Intracellular breakdown", ingredients: ["Methylfolate", "B12"] }
      ],
      keyInsight: ""
    },
    {
      id: 'autonomic',
      icon: Brain,
      title: "Nervous System Support",
      subtitle: "Nerve Signaling",
      summary: "L-theanine has been studied in small trials for short-term stress, and magnesium supports normal nervous system function.",
      problem: "The nervous system balances 'fight-or-flight' (sympathetic) and 'rest-and-digest' (parasympathetic) signals.",
      solution: "We include L-theanine and magnesium, which have been studied for their roles in normal nerve signaling.",
      mechanisms: [
        { name: "GABA-A", role: "Inhibitory system", ingredients: ["L-Theanine", "Magnesium"] },
        { name: "Nervous System Function", role: "Supports normal nervous system function", ingredients: ["Magnesium"] }
      ],
      keyInsight: ""
    },
    {
      id: 'cardiovascular',
      icon: Heart,
      title: "Blood Pressure Awareness",
      subtitle: "Safety Note",
      summary: "The formula may affect blood pressure and heart rate. If yours runs low, you have POTS, or you take midodrine, fludrocortisone, droxidopa, a beta-blocker, ivabradine, clonidine or guanfacine, talk with your healthcare provider before starting. Stop and seek advice if dizziness on standing gets worse.",
      problem: "Many people in this community have low blood pressure, so we tracked the blood pressure and heart rate effects of every ingredient. Taurine, quercetin, grape seed and chlorogenic acid can each lower blood pressure slightly, and the effects may add up. Standing blood pressure has not been studied for any of them.",
      solution: "Take each serving with a light meal or snack and a full glass of fluid, take your first serving seated, and keep your usual salt and fluid plan.",
      mechanisms: [
        { name: "Sodium", role: "Small sodium contribution; does not replace your salt and fluid plan", ingredients: ["Sodium Ascorbate"] }
      ],
      keyInsight: "Sodium ascorbate adds about 130 mg of sodium per day (65 mg per scoop) alongside the vitamin C."
    },
    {
      id: 'gi-protection',
      icon: Pill,
      title: "Gut Lining Support",
      subtitle: "GI Integrity",
      summary: "Zinc carnosine has been studied in small human trials for supporting the stomach and gut lining.",
      problem: "A healthy gut lining supports normal nutrient absorption.",
      solution: "Protect mucosa and use gentle forms of nutrients.",
      mechanisms: [
        { name: "Mucosal Protection", role: "Studied for supporting the stomach and gut lining", ingredients: ["Zinc Carnosine"] },
        { name: "Buffered Forms", role: "Reduces irritation", ingredients: ["Sodium Ascorbate"] }
      ],
      keyInsight: "Zinc carnosine has been studied in human trials in Japan for supporting the stomach lining."
    }
  ];

  // Cluster the 11 research areas into 4 thematic groups for visual rhythm.
  const clusters: Array<{
    id: string;
    label: string;
    title: string;
    subtitle: string;
    accent: string;
    pathwayIds: string[];
  }> = [
    {
      id: 'protect',
      label: 'Cluster 01',
      title: 'Collagen Turnover Research',
      subtitle: 'Ingredients studied in lab research for effects on the enzymes that break down connective tissue.',
      accent: '#0F2A22',
      pathwayIds: ['mmp-inhibition', 'transcription', 'vicious-cycle']
    },
    {
      id: 'build',
      label: 'Cluster 02',
      title: 'Collagen Formation and Energy',
      subtitle: 'Vitamin C for normal collagen formation, plus B vitamins and NR for normal energy metabolism.',
      accent: '#2D6B52',
      pathwayIds: ['synthesis', 'fibroblasts']
    },
    {
      id: 'calm',
      label: 'Cluster 03',
      title: 'Mast Cells and Histamine',
      subtitle: 'Ingredients studied in lab research on mast cells, plus B-vitamins involved in normal histamine metabolism.',
      accent: '#B36B4D',
      pathwayIds: ['mast-cells', 'histamine']
    },
    {
      id: 'power',
      label: 'Cluster 04',
      title: 'Power the System',
      subtitle: 'Mitochondrial energy, nervous system support, blood pressure awareness and gut lining support.',
      accent: '#A0825A',
      pathwayIds: ['mitochondria', 'autonomic', 'cardiovascular', 'gi-protection']
    }
  ];

  const pathwayById = Object.fromEntries(pathways.map((p) => [p.id, p]));

  return (
    <>
      {/* SECTION 1: VICIOUS CYCLE - pinned scroll-scrubbed sequence */}
      <ViciousCycle />

      {/* SECTION 2: DARK BAND - "11 research areas" intro + index of the four groups */}
      <section aria-labelledby="formula-heading" className="bg-[#0F2A22] px-5 md:px-8 py-24 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <h2 id="formula-heading" data-reveal className="zt-h2 zt-on-dark font-serif font-bold text-[#FBF9F5]">
            One system drawing on 11 areas of research, <span className="text-[#D4A373] italic font-normal">each labeled by evidence</span>
          </h2>
          <p data-reveal style={{ "--d": "140ms" } as React.CSSProperties} className="mt-6 mx-auto max-w-2xl text-lg md:text-xl leading-relaxed text-white/80">
            Rather than focusing on one thing, the formula draws on research in several areas, from collagen formation and energy metabolism to the gut lining, organized into four clusters. Where that research is lab-only, we say so; the human evidence for each ingredient is on its page.
          </p>

          <ul data-reveal-stagger="90" className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {clusters.map((c) => (
              <li key={c.id} data-reveal="scale">
                <a
                  href={`#cluster-${c.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/25 px-5 text-sm font-semibold text-white/90 transition-[border-color,background-color] duration-300 ease-brand hover:border-white/60 hover:bg-white/[0.06]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#D4A373]" aria-hidden="true" />
                  {c.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SECTION 3: CLUSTERED PATHWAY GRID - research / safety copy: motion-exempt */}
      <section className="bg-[#EBE8E1] px-5 md:px-8 py-24 md:py-32">
        <div className="max-w-6xl mx-auto space-y-20 md:space-y-24">

          {clusters.map((cluster) => {
            const clusterPathways = cluster.pathwayIds.map((id) => pathwayById[id]).filter(Boolean);

            return (
              <div key={cluster.id} id={`cluster-${cluster.id}`} className="scroll-mt-28">
                <div data-reveal className="mb-8 pb-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-10 items-end border-b border-[color:var(--zt-line-2)]">
                  <h3 className="md:col-span-6 zt-h3 font-serif font-bold text-[#3D3733] !text-[clamp(1.5rem,1.4vw+1rem,2.25rem)]">
                    {cluster.title}
                  </h3>
                  <p className="md:col-span-6 text-base leading-relaxed text-[#5D5752]">
                    {cluster.subtitle}
                  </p>
                </div>

                <div data-reveal-stagger="110" className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 items-start">
                  {clusterPathways.map((pathway) => {
                    const open = expandedSection === pathway.id;
                    const panelId = `pathway-panel-${pathway.id}`;
                    return (
                    <div key={pathway.id} data-reveal>
                    <div
                      className={`zt-lift rounded-[var(--radius-card)] border bg-[#FBF9F5] transition-[border-color,box-shadow] duration-300 ease-brand ${
                        open ? "border-[color:var(--zt-line-control)] shadow-[var(--zt-shadow-md)]" : "border-[color:var(--zt-line-2)] hover:border-[color:var(--zt-line-control)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSection(pathway.id)}
                        aria-expanded={open}
                        aria-controls={panelId}
                        className="w-full p-6 flex items-start gap-4 text-left rounded-[var(--radius-card)]"
                      >
                        <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#B36B4D]/10" aria-hidden="true">
                          <pathway.icon className="h-5 w-5 text-[#8F5238]" strokeWidth={1.75} />
                        </span>

                        <span className="flex-grow">
                          <span className="flex justify-between items-start gap-3">
                            <span>
                              <span className="block font-bold text-[#3D3733] text-lg leading-tight">{pathway.title}</span>
                              <span className="block mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#8F5238]">
                                {pathway.subtitle}
                              </span>
                            </span>
                            <ChevronDown
                              className={`h-5 w-5 flex-shrink-0 text-[#6B655F] transition-transform duration-300 ease-brand ${open ? "rotate-180" : ""}`}
                              aria-hidden="true"
                            />
                          </span>

                          {!open && (
                            <span className="mt-3 block text-sm leading-relaxed text-[#5D5752] line-clamp-2">
                              {pathway.summary}
                            </span>
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            id={panelId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6">
                              <p className="mb-4 text-sm leading-relaxed text-[#3D3733]">{pathway.summary}</p>
                              <div className="mb-4 space-y-3 rounded-xl bg-[#F2F0EA] p-4 text-sm">
                                {pathway.problem && (
                                <div>
                                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#3D3733]">
                                    <AlertCircle size={13} className="text-[#8F5238]" aria-hidden="true" /> The Biology
                                  </span>
                                  <p className="mt-1 leading-relaxed text-[#5D5752]">{pathway.problem}</p>
                                </div>
                                )}
                                <div>
                                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#3D3733]">
                                    <CheckCircle2 size={13} className="text-[#1F5A45]" aria-hidden="true" /> What We Include
                                  </span>
                                  <p className="mt-1 leading-relaxed text-[#5D5752]">{pathway.solution}</p>
                                </div>
                              </div>

                              <div className="mb-4 space-y-2">
                                {pathway.mechanisms.map((mech, i) => (
                                  <div key={i} className="flex flex-col sm:flex-row gap-2 border-b border-[color:var(--zt-line)] pb-2 text-sm last:border-0 last:pb-0">
                                    <span className="font-bold text-[#3D3733] sm:w-1/3">{mech.name}</span>
                                    <div className="sm:w-2/3">
                                      <span className="mb-1 block text-[#5D5752]">{mech.role}</span>
                                      <div className="flex flex-wrap gap-1.5">
                                        {mech.ingredients.map((ing, j) => (
                                          <span key={j} className="rounded-md bg-[#EBE8E1] px-2 py-0.5 text-xs font-semibold text-[#3D3733]">
                                            {ing}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {pathway.keyInsight && (
                              <div className="rounded-xl border border-[color:var(--zt-line-2)] p-4">
                                <p className="mb-1 text-xs font-bold uppercase tracking-[0.08em] text-[#8F5238]">Research Note</p>
                                <p className="text-sm italic leading-relaxed text-[#3D3733]">"{pathway.keyInsight}"</p>
                              </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <p className="pt-4 text-center text-sm font-bold uppercase tracking-[0.12em] text-[#5D5752]">
            26 Ingredients, 11 Research Areas, 1 System
          </p>

        </div>
      </section>
    </>
  );
}
