/* client/src/pages/Home.tsx */
import { useEffect } from 'react';
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WhyZebraMascot from '@/components/WhyZebraMascot';
import OurStory from '@/components/OurStory';
import ProductGrid from '@/components/ProductGrid';
import ExclusionsBlock from '@/components/ExclusionsBlock';
import Footer from '@/components/Footer';
import FloatingCTA from '@/components/FloatingCTA';
import BrandByNumbers from '@/components/BrandByNumbers';
import IngredientLinks from '@/components/IngredientLinks';
import { useReveal } from '@/hooks/useReveal';

// Direct imports - these were lazy-loaded but the prerender engine ships
// the Suspense fallback (empty div) for them, so 8 FAQs, the Collagen
// Shredder science framing, and Quality Standards were
// invisible to Google/Ahrefs/AudioEye. Loading directly ensures they
// appear in the prerendered HTML.
import CollagenScienceSection from '@/components/CollagenScienceSection';
import QualityStandards from '@/components/QualityStandards';
import FAQ from '@/components/FAQ';

export default function Home() {
  // Scroll reveals for every [data-reveal] on the page (hidden only by JS, only below the fold).
  useReveal();

  // Focus the hero email input when navigating with #hero-waitlist-email hash
  // (e.g., 'Reserve the Full System' CTA on the ProductGrid)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const focusHeroEmail = () => {
      if (window.location.hash === '#hero-waitlist-email') {
        const el = document.getElementById('hero-waitlist-email') as HTMLInputElement | null;
        if (el) {
          el.focus({ preventScroll: false });
        }
      }
    };
    // Run on mount and on subsequent hash changes
    focusHeroEmail();
    window.addEventListener('hashchange', focusHeroEmail);
    return () => window.removeEventListener('hashchange', focusHeroEmail);
  }, []);

  return (
    <div className="min-h-screen bg-[#EBE8E1]">
      {/* GLOBAL NAVIGATION */}
      <Navigation />

      <main id="main-content">
        {/* ... (Hero) */}
        <Hero />

        {/* 1.5. WHY ZEBRA - positioning statement (signature word reveal) */}
        <WhyZebraMascot />

        {/* 2. OUR STORY - Ken & Ava. Placed right after the hero so the
                  founder story answers "why trust them" before the
                  manufacturing detail. */}
        <OurStory />

        {/* 3. QUALITY STANDARDS - manufacturing integrity */}
        <QualityStandards />

        {/* 3.5. EXCLUSIONS - what's NOT in the formula. */}
        <ExclusionsBlock />

        {/* 3.75. BY THE NUMBERS - animated stat band (26 / 100% / 11 / 0) */}
        <BrandByNumbers />

        {/* 4. THE SCIENCE SUMMARY + LINK TO DEEP DIVE */}
        <CollagenScienceSection />

        {/* 5. PRODUCT GRID */}
        <div id="products">
          <ProductGrid />
        </div>

        {/* 5.5. INGREDIENT INDEX - crawlable links to every ingredient page */}
        <IngredientLinks />

        {/* 6. SOCIAL PROOF & OBJECTIONS */}
        <FAQ />
      </main>

      {/* GLOBAL FOOTER & UTILITIES */}
      <Footer />
      <FloatingCTA />
    </div>
  );
}