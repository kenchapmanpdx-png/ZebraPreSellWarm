/* client/src/components/Footer.tsx */
import { Link, useLocation } from "wouter";
import { ArrowUp } from "lucide-react";
import { COPYRIGHT_YEAR } from "@/lib/siteDates";
import { datesFor } from "@/data/pageDates";
import { CLUSTER_HUBS } from "@/data/clusterHubs";
import MotionSwitch from "./MotionSwitch";

export default function Footer() {
  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === "full" ? "smooth" : "auto" });
  // Per-page date (client/src/data/pageDates.ts). Ingredient pages show
  // theirs in the header and byline, so the footer skips them.
  const [location] = useLocation();
  const isIngredientPage = /^\/ingredients\/[a-z0-9-]+\/?$/.test(location);
  const modified = isIngredientPage ? undefined : datesFor(location)?.modified;

  return (
    <footer className="bg-[#0F2A22] text-[#EBE8E1] pt-24 pb-12 px-5 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#EBE8E1] rounded-lg flex items-center justify-center text-[#3D3733] font-serif font-bold text-xl">
                Z
              </div>
              <span className="font-serif font-bold text-2xl tracking-tight">
                Zebra<span className="text-[#B36B4D]">Thrive</span>
              </span>
            </div>
            <p className="text-[#EBE8E1]/80 text-sm leading-relaxed mb-8">
              Supplements formulated for the hypermobile and histamine-sensitive.
              Research-driven. Confirmed excipients disclosed.
            </p>
          </div>

          {/* Explore Links */}
          <div className="grid grid-cols-2 gap-8 sm:gap-16">
            <nav aria-labelledby="footer-explore">
              <p id="footer-explore" className="text-[#D9967A] font-bold uppercase tracking-[0.2em] text-[11px] mb-6">Explore</p>
              <ul className="space-y-4 text-sm font-medium text-[#EBE8E1]/80">
                <li><a href="/#story" className="hover:text-white transition-colors">Our Story</a></li>
                <li><Link href="/ingredients" className="hover:text-white transition-colors">Ingredients</Link></li>
                <li><Link href="/excipients" className="hover:text-white transition-colors">Excipients</Link></li>
                {CLUSTER_HUBS.filter((h) => h.published).map((h) => (
                  <li key={h.path}><Link href={h.path} className="hover:text-white transition-colors">{h.crumb}</Link></li>
                ))}
                <li><Link href="/our-promise" className="hover:text-white transition-colors">The Constitution</Link></li>
              </ul>
            </nav>
            <nav aria-labelledby="footer-legal">
              <p id="footer-legal" className="text-[#D9967A] font-bold uppercase tracking-[0.2em] text-[11px] mb-6">Legal</p>
              <ul className="space-y-4 text-sm font-medium text-[#EBE8E1]/80">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/shipping" className="hover:text-white transition-colors">Shipping &amp; Returns</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              </ul>
            </nav>
          </div>
        </div>

        {/* FTC SUPPLEMENT DISCLOSURE - required for dietary supplements */}
        <div className="border-t border-white/10 pt-8 mb-8">
          <p id="dshea-disclaimer" className="text-xs md:text-sm text-[#EBE8E1]/85 leading-relaxed max-w-4xl scroll-mt-24">
            <strong className="text-[#EBE8E1]">Important:</strong> These statements have not been evaluated by the Food and Drug Administration.
            This product is not intended to diagnose, treat, cure, or prevent any disease.
            Information on this site is for educational purposes only and is not a substitute for professional medical advice.
            Always consult your physician before starting any new supplement, especially if you take prescription medications or have a diagnosed medical condition.
          </p>
        </div>

        {/* Motion control: this audience includes many people with dizziness
            and motion sensitivity; the switch overrides the OS setting. */}
        <div className="mb-8">
          <MotionSwitch />
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[11px] text-[#EBE8E1]/75 uppercase tracking-widest">
            © {COPYRIGHT_YEAR} ZebraThrive. All rights reserved.
            {modified && (
              <span className="ml-3">
                Last updated <time dateTime={modified}>{modified}</time>
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top of page"
            className="min-h-[44px] text-[11px] uppercase tracking-widest text-[#EBE8E1]/75 hover:text-[#E0A386] transition-colors inline-flex items-center gap-2"
          >
            Back to Top <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
