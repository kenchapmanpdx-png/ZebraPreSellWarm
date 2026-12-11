/* client/src/pages/Home.tsx */
import { useEffect } from 'react';
import { Link } from "wouter"; // Added for the button link
import { ArrowRight } from "lucide-react"; // Added for the button icon
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import WhyZebraScene from '@/components/WhyZebraScene';
import InsideScene from '@/components/InsideScene';
import OurStory from '@/components/OurStory';
import ProductGrid from '@/components/ProductGrid';
import ExclusionsBlock from '@/components/ExclusionsBlock';
import Footer from '@/components/Footer';
import FloatingCTA from '@/components/FloatingCTA';
import BrandByNumbers from '@/components/BrandByNumbers';
import IngredientLinks from '@/components/IngredientLinks';

// Direct imports - these were lazy-loaded but the prerender engine ships
// the Suspense fallback (empty div) for them, so 8 FAQs, the Collagen
// Shredder science framing, and Quality Standards were
// invisible to Google/Ahrefs/AudioEye. Loading directly ensures they
// appear in the prerendered HTML.
import CollagenScienceSection from '@/components/CollagenScienceSection';
import QualityStandards from '@/components/QualityStandards';
import FAQ from '@/components/FAQ';

export default function Home() {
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

  // Scroll observer for fade-in animations
  useEffect(() => {
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('appear');
        }
      });
    };
    const observer = new IntersectionObserver(observerCallback, { threshold: 0.1 });
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#EBE8E1] selection:bg-[#B36B4D]/20">
      {/* GLOBAL NAVIGATION */}
      <Navigation overDark />

      <main id="main-content">
        {/* ... (Hero) */}
        <Hero />

        {/* 1.5. WHY ZEBRA - Brand Mascot Block */}
        <WhyZebraScene />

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
        <div id="products" className="fade-in py-8 md:py-16">
          <ProductGrid />
        </div>

        {/* 5.5. INGREDIENT INDEX - crawlable links to every ingredient page */}
        {/* 5.25 WHAT'S INSIDE: pinned burst (PX-J3 + PX-J7) */}
        <InsideScene />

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