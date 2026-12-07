/* client/src/components/IngredientLinks.tsx
 *
 * Homepage index of every ingredient page. Crawlable <a> links in the
 * prerendered HTML so crawlers reach all ingredient pages one click from
 * the homepage (2026-10-31 indexing audit: homepage linked to none).
 */
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { ingredientList } from "@/data/ingredients";

const slugify = (text: string) => {
  const namePart = text.split(" (")[0];
  return namePart.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
};

const items = ingredientList
  .map((name) => ({ name: name.split(" (")[0], slug: slugify(name) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function IngredientLinks() {
  return (
    <section
      aria-labelledby="ingredient-index-heading"
      className="bg-[#EBE8E1] px-5 md:px-8 py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
        <div className="md:col-span-4">
          <h2 id="ingredient-index-heading" data-reveal="left" className="zt-h2 font-serif font-bold text-[#3D3733]">
            Every ingredient, documented
          </h2>
          <p className="mt-5 max-w-[24rem] text-lg leading-relaxed text-[#5D5752]">
            Dose, form, why we chose it, and the published studies behind each of the {items.length}.
          </p>
          <Link href="/ingredients" className="btn-secondary group mt-8">
            Browse all ingredients
            <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>
        {/* Crawlable index: plain links in columns, read top to bottom. */}
        <ul data-reveal-stagger="28" className="md:col-span-8 columns-2 lg:columns-3 gap-x-10 border-t border-[color:var(--zt-line-2)] pt-4">
          {items.map((it) => (
            <li key={it.slug} data-reveal="fade" className="break-inside-avoid" lang="en">
              <Link
                href={`/ingredients/${it.slug}`}
                className="flex min-h-[44px] items-center border-b border-[color:var(--zt-line)] py-2 text-[0.9375rem] font-medium [hyphens:auto] [overflow-wrap:anywhere] text-[#3D3733] transition-colors duration-300 ease-brand hover:text-[#8F5238]"
              >
                {it.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
