/* client/src/data/pageDates.ts
 *
 * Single source of truth for page dates. Feeds:
 *   - sitemap <lastmod>                 (scripts/generate-sitemap.ts)
 *   - JSON-LD datePublished / dateModified / lastReviewed (client/src/prerender.tsx)
 *   - visible "Last updated" lines      (IngredientDetail, Footer)
 *   - Markdown companions + llms files  (scripts/generate-md-pages.ts)
 *   - IndexNow pings, indirectly        (scripts/indexnow-ping.ts diffs sitemap lastmod)
 *
 * Why hand-maintained: Vercel builds from a shallow git clone, so `git log`
 * returns the deploy date for every file and every <lastmod> came out
 * identical (2026-11-01 SEO/GEO gap audit, G4/G5).
 *
 * RULES (bump in the same commit as the change):
 *   modified   = last change to the page's main content (body copy or the
 *                ingredient's data block). Drives dateModified, lastReviewed
 *                and the visible date.
 *   structural = last significant non-content change (structured data, links,
 *                title/description). Sitemap only.
 *   INGREDIENT_TEMPLATE_CHANGED = same idea for changes to the shared
 *                ingredient template (IngredientDetail / IngredientPage / prerender).
 *   Never bump a date for a cosmetic change (styling, copyright year).
 *
 * Initial values (2026-11-01) come from `git log -L` on each ingredient's block
 * in ingredients.ts and `git log` on each page file, full-history clone.
 * published = first public date, clamped to the domain launch (2026-05-10).
 */

export type PageDate = {
  published: string;
  modified: string;
  structural?: string;
};

export const SITE_LAUNCH = "2026-05-10";

// Last significant change to the shared ingredient template.
// 2026-11-01: titles, descriptions, visible breadcrumbs, end-of-page CTA,
// HowTo markup removed, datePublished added.
// 2026-11-05: question-format H2s, per-ingredient image, references rebuilt
// from PubMed records (the sitemap still said 11-01 until 11-07).
// 2026-11-07: JSON-LD dates carry time + offset; isPartOf -> WebSite;
// citation headlines.
// 2026-11-14: citation authors as Person/Organization (schema.org validation).
// 2026-12-02: share cards regenerated from v9.0 data (versioned URLs); reference links separated in page text.
export const INGREDIENT_TEMPLATE_CHANGED = "2026-12-02";

// JSON-LD / article:* times. Google's Rich Results Test flags date-only values
// ("Invalid datetime value", "missing a timezone"). Midnight in Arizona
// (America/Phoenix, no DST, always UTC-07:00), where the site is run.
export function isoDateTime(date: string): string {
  return `${date}T00:00:00-07:00`;
}

export const CORE_PAGE_DATES: Record<string, PageDate> = {
  // 2026-11-01: homepage FAQ answers now rendered in the page HTML.
  // 2026-11-05: brand-first BLUF sentence + nine H2s rewritten as claims.
  // 2026-11-07: WebSite (site name) JSON-LD.
  // 2026-11-14: claims audit copy merged (home sections).
  // 2026-11-25: formula v9.0: 26 ingredients, 11 pathways, chromium, astaxanthin and luteolin retired, powder 6.8 g.
  // 2026-12-02: research section and FAQ aligned to v9.0 claims rules; whole-product blood pressure caution; description shortened.
  "/": { published: SITE_LAUNCH, modified: "2026-12-02", structural: "2026-12-02" },
  // 2026-11-01: visible breadcrumbs, card headings H3 -> H2.
  // 2026-11-07: title, H1 and opening paragraph name the brand and the 29 ingredients.
  // 2026-11-14: ItemList JSON-LD of the ingredient pages.
  // 2026-11-14: claims audit copy merged ("Confirmed excipients disclosed").
  // 2026-11-25: chromium, astaxanthin and luteolin pages retired (formula v9.0); 26 ingredients.
  "/ingredients": { published: SITE_LAUNCH, modified: "2026-11-25", structural: "2026-11-14" },
  // 2026-11-05: byline, Article markup, link to /excipients.
  // 2026-11-07: Never/Always lists promoted to H2; dropped mention of the unpublished "The How" page.
  // 2026-11-14: claims audit copy merged (commitments wording).
  // 2026-11-25: astaxanthin carrier mention removed (formula v9.0).
  // 2026-12-02: "Never underdose" restated as "Never pad the label" (doses below studied levels are disclosed); description shortened.
  "/our-promise": { published: SITE_LAUNCH, modified: "2026-12-02", structural: "2026-12-02" },
  // 2026-11-05: excipient hub added (SEO/GEO audit A13).
  // 2026-11-07: og:type article, JSON-LD datetimes.
  // 2026-11-13: FAQ "What are HPMC capsules?" added (keyword retune).
  // 2026-11-14: claims audit copy merged (carrier and excipient disclosures).
  // 2026-11-25: astaxanthin carrier row removed (formula v9.0).
  // 2026-12-02: description shortened to 159 characters.
  "/excipients": { published: "2026-11-05", modified: "2026-11-25", structural: "2026-12-02" },
  // 2026-11-13: cluster hubs drafted (noindex until published in clusterHubs.ts).
  // Set a hub's dates to its publish date in the commit that publishes it.
  // 2026-11-25: retired ingredients removed (formula v9.0).
  "/natural-mast-cell-stabilizers": { published: "2026-11-13", modified: "2026-11-25" },
  // 2026-11-25: retired ingredients removed (formula v9.0).
  "/supplements-for-hypermobility": { published: "2026-11-13", modified: "2026-11-25" },
  // 2026-11-25: retired ingredients removed (formula v9.0).
  "/supplements-for-pots": { published: "2026-11-13", modified: "2026-11-25" },
  // 2026-11-14: claims audit copy merged ("We aim to respond").
  "/contact": { published: SITE_LAUNCH, modified: "2026-11-14" },
  "/privacy": { published: SITE_LAUNCH, modified: "2026-10-07" },
  "/terms": { published: SITE_LAUNCH, modified: "2026-10-07" },
  // 2026-11-07: "Pre-launch placeholder" label replaced.
  // 2026-11-14: claims audit copy merged (tolerance wording).
  "/shipping": { published: SITE_LAUNCH, modified: "2026-11-14" },
};

export const INGREDIENT_DATES: Record<string, PageDate> = {
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "palmitoylethanolamide": { published: "2026-05-11", modified: "2026-11-25" },
  // 2026-11-07: unsourced "75% of POTS patients are deficient" removed (decision 2026-11-05).
  // 2026-11-13: FAQ on bisglycinate vs glycinate added; title names the common form (keyword retune).
  // 2026-12-02: autonomic and glycine-collagen wording removed; dose rationale restated as intake gap (decision 2026-11-05).
  "magnesium-bisglycinate": { published: "2026-05-11", modified: "2026-12-02", structural: "2026-12-02" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  // 2026-12-02: cardiovascular-benefit dose rationale replaced (no cardiovascular claim, run 31).
  "taurine": { published: SITE_LAUNCH, modified: "2026-12-02" },
  // 2026-11-05: citation metadata corrected (PMID check).
  // 2026-11-13: title leads with "Buffered Vitamin C" (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose 1,500 to 1,000 mg (formula v9.0). Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "vitamin-c": { published: SITE_LAUNCH, modified: "2026-11-25", structural: "2026-11-13" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose 500 mg (AM + PM) to 300 mg, PM only (formula v9.0).
  // 2026-12-02: inclusion reason restated on human NAD+ data; lab mast cell and collagen-enzyme lines removed from the summary.
  "nicotinamide-riboside": { published: SITE_LAUNCH, modified: "2026-12-02" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-12-02: key points restated per pine bark decision 2026-11-12; description shortened.
  "pine-bark-extract": { published: "2026-05-11", modified: "2026-12-02", structural: "2026-12-02" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: split 100 + 70 to 85 + 85 mg (formula v9.0). Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "grape-seed-extract": { published: "2026-05-11", modified: "2026-11-25" },
  // 2026-11-13: two FAQs added on mast cell and histamine evidence (keyword retune; restate existing page copy).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: "20 times" absorption figure removed pending supplier confirmation. Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "quercetin-phytosome": { published: "2026-05-11", modified: "2026-11-25" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: caffeine specification updated to 0.4% max. Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  // 2026-12-02: caffeine limit shown as a target while the lot is being sourced.
  "chlorogenic-acid": { published: "2026-05-11", modified: "2026-12-02" },
  "l-theanine": { published: SITE_LAUNCH, modified: "2026-10-08" },
  // 2026-12-02: description shortened.
  "zinc-carnosine": { published: SITE_LAUNCH, modified: "2026-11-14", structural: "2026-12-02" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "benfotiamine": { published: SITE_LAUNCH, modified: "2026-11-14" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose set at 16 mg (formula v9.0).
  "niacinamide": { published: "2026-05-11", modified: "2026-11-25" },
  // 2026-11-13: first FAQ question reworded to "P5P vs B6" (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose set at 4 mg vitamin B6 (formula v9.0).
  // 2026-12-02: description shortened.
  "p5p": { published: SITE_LAUNCH, modified: "2026-11-25", structural: "2026-12-02" },
  // 2026-11-05: Rooney 2020 citation corrected to the PubMed-indexed paper (PMID 32330571).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "r5p": { published: "2026-05-11", modified: "2026-11-14" },
  // 2026-11-13: first FAQ question reworded to "Methylfolate vs folic acid" (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "methylfolate": { published: SITE_LAUNCH, modified: "2026-11-14", structural: "2026-11-14" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "vitamin-b12": { published: SITE_LAUNCH, modified: "2026-11-14" },
  // 2026-11-13: title reads "Vegan Vitamin D3 from Lichen" (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "vitamin-d3": { published: SITE_LAUNCH, modified: "2026-11-14", structural: "2026-11-13" },
  // 2026-11-13: first FAQ question reworded to "MK-7 vs MK-4 and vitamin K1" (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "vitamin-k2": { published: SITE_LAUNCH, modified: "2026-11-25", structural: "2026-11-13" },
  // 2026-11-05: citation metadata corrected (PMID check).
  // 2026-11-13: title names the common form, copper glycinate (keyword retune).
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "copper-bisglycinate": { published: SITE_LAUNCH, modified: "2026-11-25", structural: "2026-11-13" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose 4 to 2 mg (formula v9.0). Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "manganese-bisglycinate": { published: SITE_LAUNCH, modified: "2026-11-25" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose 100 to 50 mcg (formula v9.0). Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "selenium": { published: SITE_LAUNCH, modified: "2026-11-25" },
  "pantothenic-acid": { published: SITE_LAUNCH, modified: "2026-10-08" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "biotin": { published: SITE_LAUNCH, modified: "2026-11-14" },
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  // 2026-11-25: dose 2 to 0.7 mg; inclusion reason restated (formula v9.0). Claims pass: copy aligned to the 2026-11-13 ingredient decisions.
  "boron": { published: SITE_LAUNCH, modified: "2026-11-25" },
  // 2026-11-05: unverifiable "Kohn 2020" citation replaced (PMID 37987446); unsupported 2-4 week timeline removed.
  // 2026-11-14: evidence-graded claims copy merged (claims audit Prompts 7 and 8, branch fix/public-claims-2026-11-10).
  "molybdenum": { published: SITE_LAUNCH, modified: "2026-11-14" },
};

/** Dates for a route path ("/", "/privacy", "/ingredients/niacinamide"). */
export function datesFor(path: string): PageDate | undefined {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const ing = clean.match(/^\/ingredients\/([a-z0-9-]+)$/);
  if (ing) return INGREDIENT_DATES[ing[1]];
  return CORE_PAGE_DATES[clean];
}

/** Sitemap <lastmod>: latest of content, structural, and template dates. */
export function sitemapLastmod(path: string): string | undefined {
  const d = datesFor(path);
  if (!d) return undefined;
  const isIngredient = /^\/ingredients\/[a-z0-9-]+$/.test(path);
  return [d.modified, d.structural, isIngredient ? INGREDIENT_TEMPLATE_CHANGED : undefined]
    .filter((x): x is string => Boolean(x))
    .sort()
    .pop();
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-10-08" -> "October 8, 2026". Pure string math: identical on server and client. */
export function formatDateLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
