import { IngredientData } from "@/data/ingredients";
import { buildReferences } from "@/data/references";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, AlertCircle, XCircle, Beaker, ShieldCheck, Microscope } from "lucide-react";
import { datesFor, formatDateLabel } from "@/data/pageDates";
import Breadcrumbs from "@/components/Breadcrumbs";

interface IngredientDetailProps {
    data: IngredientData;
}


// Evidence-level classifier. Derives a tier label from the free-form
// study.design string so visitors can see at a glance whether a finding
// comes from a human trial, an observational study, or a mechanism model
// (cell-based / animal). Honest evidence-strength signal; matches the
// /our-promise framing.
type EvidenceTier = "Human RCT" | "Human Meta/Review" | "Human Observational" | "Mechanism: Animal" | "Mechanism: In Vitro" | "Review";

function classifyEvidence(design: string | undefined): EvidenceTier | null {
  if (!design) return null;
  const d = design.toLowerCase();
  // Mechanism in vitro / cell - check first to catch "Cultured human mast cell" etc.
  if (/in vitro|cell[- ]?free|cell culture|cell line|du-145|\bhek\b|primary cells|monocyte|biochemistry|mechanistic biochemistry|cell model|cultured (human )?(mast cell|fibroblast|cells)|fibroblasts?|enzyme kinetics/i.test(d)) return "Mechanism: In Vitro";
  // Animal / preclinical
  if (/\brat\b|\brats\b|\bmouse\b|\bmice\b|rabbit|drosophila|ovariectomi[sz]ed|\banimal\b|preclinical/i.test(d)) return "Mechanism: Animal";
  // Human meta-analysis / systematic review
  if (/meta[- ]?analysis|systematic review|pooled analysis|cochrane/i.test(d)) return "Human Meta/Review";
  // Human RCT - controlled trials with patient/n= counts
  if (/randomi[sz]ed|double[- ]?blind|placebo[- ]?controlled|\brct\b|clinical trial|controlled trial|safety trial|comparator trial/i.test(d)) return "Human RCT";
  // Human observational - cohort, cross-sectional, case series, comparative, pilot, biopsy
  if (/cross[- ]?sectional|case[- ]?control|\bcohort\b|observational|case report|case series|clinical case|prevalence|epidemiolog|biopsy|biopsies|pilot study|comparative study|retrospective|\bpk\b|pharmacokinetic/i.test(d)) return "Human Observational";
  // Reviews / commentary / guidelines
  if (/review|commentary|narrative|guideline|consensus|case proposal/i.test(d)) return "Review";
  // Catch-all "Human Study" / "Human Trial" patterns
  if (/^human (study|trial|pilot)/i.test(d.trim()) || /^human .* study/i.test(d.trim())) return "Human Observational";
  return null;
}

function evidenceTierStyle(tier: EvidenceTier): { bg: string; text: string; ring: string } {
  switch (tier) {
    case "Human RCT":           return { bg: "bg-emerald-100", text: "text-emerald-900", ring: "ring-emerald-300" };
    case "Human Meta/Review":   return { bg: "bg-emerald-100", text: "text-emerald-900", ring: "ring-emerald-300" };
    case "Human Observational": return { bg: "bg-sky-100",     text: "text-sky-900",     ring: "ring-sky-300" };
    case "Review":              return { bg: "bg-slate-100",   text: "text-slate-800",   ring: "ring-slate-300" };
    case "Mechanism: Animal":   return { bg: "bg-amber-100",   text: "text-amber-900",   ring: "ring-amber-300" };
    case "Mechanism: In Vitro": return { bg: "bg-orange-100",  text: "text-orange-900",  ring: "ring-orange-300" };
  }
}

export default function IngredientDetail({ data }: IngredientDetailProps) {
    // Unified, numbered reference list (sources[] then study-only PMIDs),
    // with bibliographic fields from PubMed via citations.ts. Same builder
    // feeds the .md companion and the JSON-LD citation list.
    const { refs: refList, numberFor: refNumberForPmid } = buildReferences(data);

    // Per-page content date (client/src/data/pageDates.ts). Same value as the
    // JSON-LD dateModified and the .md companion.
    const modified = datesFor(`/ingredients/${data.id}`)?.modified;
    // Headings use the short name ("Vitamin C", not "Vitamin C (Sodium Ascorbate)").
    const cleanName = data.name.split(" (")[0];
    const triadCards = [
        { title: "MCAS", content: data.triadPlain?.mcas || data.triad.mcas },
        { title: "hEDS", content: data.triadPlain?.heds || data.triad.heds },
        { title: "POTS", content: data.triadPlain?.pots || data.triad.pots }
    ].filter((item) => item.content);

    return (
        <div className="max-w-4xl mx-auto px-4 py-12 space-y-16">
            {/* Header */}
            <div className="space-y-6 text-center md:text-left">
                <Breadcrumbs
                    className="justify-center md:justify-start"
                    items={[
                        { name: "Home", href: "/" },
                        { name: "Ingredients", href: "/ingredients" },
                        { name: data.name },
                    ]}
                />
                <h1 className="text-4xl md:text-6xl font-serif text-primary leading-tight break-words">{data.name}</h1>
                {data.scientificName && (
                    <p className="text-2xl text-muted-foreground italic font-light">{data.scientificName}</p>
                )}
                {modified && (
                    <p className="text-sm text-[#5D5752] leading-relaxed">
                        Last updated <time dateTime={modified}>{formatDateLabel(modified)}</time>
                    </p>
                )}
            </div>

            {/* BLUF answer capsule (40-60 words). Primary AI citation surface
                per master GEO doc §5 - leads every ingredient page. */}
            {data.bluf && (
                <section className="bg-[#0F2A22]/[0.04] border border-[#0F2A22]/15 rounded-2xl p-6 md:p-8 shadow-sm">
                    <p className="text-base md:text-lg leading-relaxed text-primary font-medium">
                        {data.bluf}
                    </p>
                </section>
            )}

            {/* patientSummary intentionally not rendered on the page once a
                BLUF capsule is present. The BLUF covers the same job in 40-60
                words; rendering both was creating a redundant pair of opening
                cards. patientSummary still flows to the /<slug>.md companion
                as a Plain-language summary section so AI assistants and the
                LLM-citation surface keep the longer prose. */}

            {/* At a Glance */}
            <Card className="bg-secondary/20 border-border shadow-md overflow-hidden ring-1 ring-black/[0.03]">
                <CardHeader className="bg-secondary/30 border-b border-border/50 py-4">
                    <h2 className="text-xl font-serif flex items-center gap-2 m-0">
                        <CheckCircle2 className="w-5 h-5 text-accent" aria-hidden="true" />
                        {cleanName} at a glance
                    </h2>
                </CardHeader>
                <CardContent className="p-8 grid gap-8 md:grid-cols-2">
                    {/* atAGlance.whatItIs and atAGlance.whyWeIncludeIt
                        intentionally not rendered here. The BLUF above states
                        both. Those fields stay in ingredients.ts for the
                        prerender meta description fallback and the .md
                        companion's Quick reference block. */}
                    <div className="space-y-3">
                        <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-[#8F5238]">Daily Dose</h3>
                        <p className="text-xl font-serif font-medium text-primary"><strong className="font-medium">{data.atAGlance.dose}</strong></p>
                    </div>
                    <div className="space-y-3">
                        <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-[#8F5238]">Key Points</h3>
                        <div className="flex flex-wrap gap-2">
                            {data.atAGlance.keyBenefits.map((benefit, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm bg-white/60 px-3 py-1.5 rounded-full border border-border/50 shadow-sm">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-accent/70" aria-hidden="true" />
                                    {benefit}
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* How It Works */}
            <section className="space-y-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-accent/10 rounded-lg">
                        <Beaker className="w-6 h-6 text-accent" aria-hidden="true" />
                    </div>
                    <h2 className="text-3xl font-serif">How does {cleanName} work?</h2>
                </div>
                <div className="prose prose-slate max-w-none text-lg leading-relaxed text-muted-foreground space-y-4">
                    {data.howItWorks.split('\n\n').map((para, i) => (
                        <p key={i}>{para}</p>
                    ))}
                </div>
            </section>

            {/* What the Research Shows */}
            <section className="space-y-8 bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-border/50">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/5 rounded-lg">
                        <Microscope className="w-6 h-6 text-primary" aria-hidden="true" />
                    </div>
                    <h2 className="text-3xl font-serif">What does the research show for {cleanName}?</h2>
                </div>

                <Accordion type="single" collapsible className="w-full space-y-4">
                    {data.research.map((item, idx) => (
                        <AccordionItem key={idx} value={`research-${idx}`} className="border rounded-2xl px-6 bg-[#FDFBF7]/50">
                            <AccordionTrigger className="text-left text-xl font-serif hover:no-underline py-6">
                                {item.outcome}
                            </AccordionTrigger>
                            <AccordionContent forceMount className="space-y-6 pb-8">
                                {item.summary && <p className="text-lg font-medium text-primary/80 border-l-2 border-accent pl-4">{item.summary}</p>}
                                <div className="grid gap-6">
                                    {item.studies.map((study, sIdx) => (
                                        <div key={sIdx} className="bg-white p-6 rounded-xl border border-border/40 shadow-sm space-y-3">
                                            <div className="flex justify-between items-start gap-4">
                                                <cite className="font-serif text-lg not-italic text-primary">
                                                    {refNumberForPmid(study.pmid) !== undefined && (
                                                        <a
                                                            href={`#ref-${refNumberForPmid(study.pmid)}`}
                                                            className="text-[#8F5238] font-bold mr-2 no-underline hover:underline"
                                                            aria-label={`Jump to reference ${refNumberForPmid(study.pmid)}`}
                                                        >
                                                            [{refNumberForPmid(study.pmid)}]
                                                        </a>
                                                    )}
                                                    {study.source}
                                                </cite>
                                                {study.pmid && (
                                                    <Badge variant="outline" className="text-[10px] uppercase tracking-tighter shrink-0">PMID: {study.pmid}</Badge>
                                                )}
                                            </div>
                                            {(() => {
                                                const tier = classifyEvidence(study.design);
                                                return (
                                                    <div className="flex items-center gap-3 flex-wrap">
                                                        {tier && (() => {
                                                            const s = evidenceTierStyle(tier);
                                                            return (
                                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ${s.bg} ${s.text} ${s.ring}`}>
                                                                    {tier}
                                                                </span>
                                                            );
                                                        })()}
                                                        {study.design && (
                                                            <p className="text-xs font-bold uppercase tracking-widest text-[#8F5238]">{study.design}</p>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                            <p className="text-muted-foreground leading-relaxed">{study.finding}</p>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>

            </section>

            {/* For the Triad Specifically */}
            {triadCards.length > 0 && (
            <section className="space-y-10">
                <div className="text-center space-y-2">
                    <h2 className="text-4xl font-serif">What to know about {cleanName} if you live with {triadCards.length === 3 ? "hEDS, POTS or MCAS" : triadCards.map((c) => c.title).join(" or ")}</h2>
                </div>
                <div className={`grid gap-8 ${triadCards.length === 3 ? "md:grid-cols-3" : triadCards.length === 2 ? "md:grid-cols-2" : ""}`}>
                    {triadCards.map((item, idx) => (
                        <div key={idx} className="group relative p-8 bg-white rounded-3xl shadow-lg border border-border/30 transition-all hover:-translate-y-1">
                            <h3 className="absolute top-0 right-8 -translate-y-1/2 bg-[#8F5238] text-white px-4 py-1 rounded-full text-xs font-bold shadow-md m-0">
                                {cleanName} and {item.title}
                            </h3>
                            <p className="text-muted-foreground leading-relaxed mt-2">{item.content}</p>
                        </div>
                    ))}
                </div>
            </section>
            )}

            {/* Why We Chose This Form */}
            <section className="space-y-8 p-10 md:p-14 bg-primary text-primary-foreground rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 space-y-8">
                    <div className="space-y-4">
                        <h2 className="text-3xl font-serif !text-primary-foreground">Why we chose this form of {cleanName}</h2>
                        <div className="inline-block px-4 py-2 bg-accent/20 border border-accent/30 rounded-lg">
                            <strong className="text-accent-foreground font-bold">{data.whyThisForm.form}</strong>
                        </div>
                    </div>

                    <p className="text-xl leading-relaxed opacity-90 font-serif">
                        {data.whyThisFormPatient || data.whyThisForm.rationale}
                    </p>

                    {data.whyThisForm.comparison && data.whyThisForm.comparison.length > 1 && (
                        <div className="pt-8 grid gap-4">
                            <h3 className="font-bold text-xs uppercase tracking-[0.2em] opacity-60">Form Comparison</h3>
                            <div className="grid gap-3">
                                {data.whyThisForm.comparison.map((comp, i) => (
                                    <div key={i} className={`p-4 rounded-xl flex items-start gap-4 transition-colors ${comp.selected ? 'bg-white/10 border border-white/20' : 'opacity-70 grayscale'}`}>
                                        {comp.selected ? <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" /> : <XCircle className="w-5 h-5 opacity-40 shrink-0 mt-0.5" aria-hidden="true" />}
                                        <div>
                                            <p className="font-bold text-sm">{comp.form}</p>
                                            {comp.difference && <p className="text-xs opacity-90">{comp.difference}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Safety & Interactions */}
            <section className="space-y-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/10 rounded-lg">
                        <ShieldCheck className="w-6 h-6 text-green-600" aria-hidden="true" />
                    </div>
                    <h2 className="text-3xl font-serif">Is {cleanName} safe? Side effects and interactions</h2>
                </div>

                <div className="grid gap-12 md:grid-cols-2">
                    {data.safety.sideEffects && (
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold border-b pb-2">Potential Side Effects</h3>
                        <p className="text-muted-foreground leading-relaxed">{data.safety.sideEffects}</p>
                    </div>
                    )}
                    {data.safety.interactions && (
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold border-b pb-2">Drug Interactions</h3>
                        <p className="text-muted-foreground leading-relaxed">{data.safety.interactions}</p>
                    </div>
                    )}
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                    <div className="p-8 bg-red-50/50 rounded-3xl border border-red-100 space-y-4">
                        <h3 className="font-bold text-xs uppercase tracking-widest text-red-800">Excipients to Avoid</h3>
                        <ul className="grid gap-2">
                            {data.safety.excipientConcerns.avoid.map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-sm text-red-900/80">
                                    <XCircle className="w-4 h-4 text-red-400" aria-hidden="true" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="p-8 bg-green-50/50 rounded-3xl border border-green-100 space-y-4">
                        <h3 className="font-bold text-xs uppercase tracking-widest text-green-800">Excipients</h3>
                        <ul className="grid gap-2">
                            {data.safety.excipientConcerns.safe.map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-sm text-green-900/80">
                                    <CheckCircle2 className="w-4 h-4 text-green-400" aria-hidden="true" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {data.safety.cautions && (
                    <div className="p-8 bg-accent/5 rounded-[2rem] border border-accent/20 flex gap-6 italic">
                        <AlertCircle className="w-8 h-8 text-accent shrink-0" aria-hidden="true" />
                        <p className="text-lg text-primary/80 leading-relaxed">{data.safety.cautions}</p>
                    </div>
                )}
            </section>

            {/* Titration Protocol */}
            {data.howToStart && (
                <section id="how-to-start" className="space-y-10 scroll-mt-28">
                    <h2 className="text-3xl font-serif">How to start {cleanName}</h2>
                    <div className="overflow-hidden border border-border/50 rounded-[2rem] shadow-xl bg-white p-2">
                        <Table regionLabel="How to start: dosing schedule">
                            <TableHeader className="bg-secondary/20">
                                <TableRow className="border-none">
                                    <TableHead className="py-6 px-8 text-xs uppercase tracking-[0.2em] font-bold">Protocol Step</TableHead>
                                    <TableHead className="py-6 px-8 text-xs uppercase tracking-[0.2em] font-bold">Suggested Dosage</TableHead>
                                    <TableHead className="py-6 px-8 text-xs uppercase tracking-[0.2em] font-bold">Key Notes</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.howToStart.protocol.map((step, i) => (
                                    <TableRow key={i} className="border-border/30 hover:bg-secondary/5">
                                        <TableCell className="py-6 px-8 font-bold text-primary">{step.step}</TableCell>
                                        <TableCell className="py-6 px-8 font-serif text-lg">{step.dosage}</TableCell>
                                        <TableCell className="py-6 px-8 text-muted-foreground text-sm leading-relaxed">{step.notes || "-"}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    {data.howToStart.timeline && (
                        <div className="text-center p-6 bg-secondary/30 rounded-2xl border border-border/50">
                            <p className="font-serif italic text-lg text-primary/80">"{data.howToStart.timeline}"</p>
                        </div>
                    )}
                </section>
            )}

            {/* State of the Evidence (formerly Evidence Gaps). Demoted from
                inside the Research section to here so the buying-decision flow
                isn't broken by a warning-shaped block mid-page. Neutral styling
                signals scientific honesty without alarm. */}
            {data.evidenceGaps && (
                <section className="pt-8">
                    <div className="p-6 md:p-8 bg-white/40 border border-border/40 rounded-2xl">
                        <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground mb-3">State of the Evidence</h3>
                        <p className="text-sm md:text-base text-foreground/75 leading-relaxed">{data.evidenceGaps}</p>
                    </div>
                </section>
            )}

            {/* References (numbered, unified across sources + research studies).
                Hidden when refList is empty so pages with PubMed verification
                still pending don't show a 'References (0)' stub. */}
            {refList.length > 0 && (
            <section id="references" className="pt-16 border-t border-border/50">
                <Accordion type="single" collapsible>
                    <AccordionItem value="references" className="border-none">
                        <AccordionTrigger className="text-muted-foreground hover:no-underline flex justify-center py-4 bg-secondary/20 rounded-xl">
                            References ({refList.length})
                        </AccordionTrigger>
                        <AccordionContent forceMount>
                            <p className="pt-8 px-4 md:px-12 text-xs text-muted-foreground">
                                Authors, journals, dates and study types as indexed by PubMed.
                            </p>
                            <ol className="space-y-6 pt-6 px-4 md:px-12 list-none">
                                {refList.map((ref) => (
                                    <li
                                        key={ref.n}
                                        id={`ref-${ref.n}`}
                                        className="text-sm border-l-2 border-border/50 pl-6 py-1 scroll-mt-24"
                                    >
                                        <p className="font-serif text-lg leading-snug text-foreground">
                                            <span className="text-[#8F5238] font-bold mr-2">[{ref.n}]</span>
                                            {ref.title}
                                        </p>
                                        {(ref.authors || ref.journal || ref.year) && (
                                            <p className="mt-1 text-muted-foreground leading-relaxed">
                                                {ref.authors && <>{ref.authors.replace(/\.$/, "")}. </>}
                                                {ref.journal && <cite className="italic">{ref.journal}</cite>}
                                                {ref.journal ? `. ${ref.year}${ref.locator ? `;${ref.locator}` : ""}.` : ref.year ? `${ref.year}.` : ""}
                                            </p>
                                        )}
                                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                            {ref.studyType && (
                                                <span className="uppercase tracking-widest text-[10px] text-[#3D3733] bg-[#EBE8E1] border border-border/60 rounded px-2 py-0.5">
                                                    {ref.studyType}
                                                </span>
                                            )}{" "}
                                            {ref.pmid && (
                                                <a
                                                    href={`https://pubmed.ncbi.nlm.nih.gov/${ref.pmid}/`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block py-1 text-[#8F5238] underline underline-offset-2 hover:text-[#3D3733]"
                                                >
                                                    PubMed {ref.pmid}
                                                </a>
                                            )}{" "}
                                            {ref.doi && (
                                                <a
                                                    href={`https://doi.org/${ref.doi}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block py-1 text-[#8F5238] underline underline-offset-2 hover:text-[#3D3733] break-all"
                                                >
                                                    doi:{ref.doi}
                                                </a>
                                            )}{" "}
                                            {ref.pmc && (
                                                <a
                                                    href={`https://pmc.ncbi.nlm.nih.gov/articles/${ref.pmc}/`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block py-1 text-[#8F5238] underline underline-offset-2 hover:text-[#3D3733]"
                                                >
                                                    Free full text ({ref.pmc})
                                                </a>
                                            )}{" "}
                                            {!ref.pmid && ref.link && (
                                                <a
                                                    href={ref.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block py-1 text-[#8F5238] underline underline-offset-2 hover:text-[#3D3733] break-all"
                                                >
                                                    Source
                                                </a>
                                            )}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </section>
            )}

            {/* Patient FAQ - common questions in plain language */}
            {data.faq && data.faq.length > 0 && (
                <section className="space-y-6">
                    <h2 className="text-3xl font-serif text-primary">Common questions about {cleanName}</h2>
                    <Accordion type="single" collapsible className="space-y-3">
                        {data.faq.map((item, i) => (
                            <AccordionItem key={i} value={`faq-${i}`} className="bg-white/60 border border-border/50 rounded-xl px-6">
                                <AccordionTrigger className="text-left font-semibold py-5 hover:no-underline">
                                    {item.q}
                                </AccordionTrigger>
                                <AccordionContent forceMount className="text-base leading-relaxed text-foreground/80 pb-5">
                                    {item.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </section>
            )}

            {/* Author byline (relocated from top, master GEO doc §17 YMYL).
                The JSON-LD `author` field on MedicalWebPage carries the same
                attribution for AI crawlers; this visible line backs it. */}
            <section className="pt-8 border-t border-border/40 text-sm text-muted-foreground/80">
                <p>
                    Written by <span className="font-medium text-foreground/85">Ken Chapman</span>, Founder of ZebraThrive.
                    {modified && (
                        <>
                            {" "}Reviewed and last updated <time dateTime={modified}>{formatDateLabel(modified)}</time>.
                        </>
                    )}
                </p>
            </section>
        </div>
    );
}
