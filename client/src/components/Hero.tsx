/* client/src/components/Hero.tsx */
import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Check, Clock } from 'lucide-react';
import { usePointerParallax } from '@/hooks/usePointerParallax';
import { trackLead } from "@/lib/metaPixel";
import { trackGa } from "@/lib/analytics";

const WORDS = ['Unseen', 'Disbelieved', 'Dismissed', 'Frustrated', 'Fighting Alone', 'Overlooked', 'Rare', 'Resilient'];
const WORD_INTERVAL_MS = 4000;
const WORD_ROTATIONS = 3;

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FALLBACK_ERROR =
  "Something went wrong. Please try again, or email ken@wellnessforzebras.com.";

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    const msg = (data as { message?: unknown } | null)?.message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  } catch {
    /* non-JSON body */
  }
  return FALLBACK_ERROR;
}

export default function Hero() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  // Always starts at 0 so the prerendered word matches the first client render.
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const words = WORDS;

  // Rotate only after mount, only when the user has NOT asked for reduced
  // motion, and stop after WORD_ROTATIONS full passes through the list.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    const maxTicks = WORDS.length * WORD_ROTATIONS;
    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks += 1;
      setCurrentWordIndex((prev) => (prev + 1) % WORDS.length);
      if (ticks >= maxTicks) window.clearInterval(interval);
    }, WORD_INTERVAL_MS);

    // If the user turns on reduced motion mid-visit, stop immediately.
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) window.clearInterval(interval);
    };
    reduceMotion.addEventListener?.('change', onChange);

    return () => {
      window.clearInterval(interval);
      reduceMotion.removeEventListener?.('change', onChange);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setEmailError('Please enter a valid email address, like name@example.com.');
      emailRef.current?.focus();
      return;
    }
    setEmailError('');
    setIsSubmitting(true);

    try {
      const hp = (document.getElementById('hero-website-hp') as HTMLInputElement | null)?.value || '';
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, website: hp }),
      });

      if (response.ok) {
        toast({
          title: "You're on the list!",
          description: "We'll notify you the moment ZebraThrive is available."
        });
        setEmail('');
        trackLead({ content_name: 'Hero waitlist' });
        trackGa('generate_lead', { form: 'hero' });
      } else {
        toast({
          title: "Something went wrong",
          description: await readErrorMessage(response),
          variant: "destructive"
        });
      }
    } catch {
      toast({
        title: "Something went wrong",
        description: FALLBACK_ERROR,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const buttonBaseStyle: React.CSSProperties = {
    backgroundImage: 'linear-gradient(to right, #0F2A22 0%, #2D6B52 50%, #0F2A22 100%)',
    backgroundSize: '200% auto',
    backgroundPosition: 'left center',
    transition: 'all 0.65s ease',
  };

  const benefits = [
    "Founder pricing locked in for first batch",
    "First access when bottles ship",
    "No spam, ever - one email at launch",
  ];

  // PX-C1 layered hero + PX-J1 pointer parallax (parallax-depth-guide v1.1).
  // Scroll owns each [data-plane] wrapper (CSS view timeline); pointer owns the <img> (GSAP).
  const stageRef = useRef<HTMLElement>(null);
  usePointerParallax(stageRef);

  const plane = (name: string, t: number, priority = false) => (
    <div data-plane={name} style={{ ['--t' as string]: t } as React.CSSProperties}>
      <picture>
        <source media="(max-width: 767px)" srcSet={`/images/plx/hero-${name}-m.webp`} width={1200} height={2000} />
        <img
          src={`/images/plx/hero-${name}-d.webp`}
          alt=""
          width={2400}
          height={1500}
          decoding="async"
          {...(priority ? { fetchPriority: 'high' as const } : {})}
        />
      </picture>
    </div>
  );

  return (
    <>
      <section
        ref={stageRef}
        className="plx plx-hero bg-[#3a3128]"
        data-plx-stage
        data-plx-range="hero"
        aria-labelledby="hero-h1"
      >
        <div role="img" aria-label="ZebraThrive system: AM capsules, PM capsules, and Daily Powder on a table">
          {plane('far', 48, true)}
          {/* PX-C5 decorative word between far and atmo: aria-hidden, never content */}
          <div data-plane="word" aria-hidden="true" style={{ ['--t' as string]: 36 } as React.CSSProperties}>
            <span className="plx-word">ZEBRA</span>
          </div>
          {plane('atmo', 30)}
          {plane('mid', 20)}
          {plane('near', -36)}
        </div>
        {/* Static global shade for headline contrast: never gets travel (file 06 §2) */}
        <div
          className="plx-shade"
          aria-hidden="true"
        />

        <div className="plx-type h-full flex flex-col items-center text-center px-6 pt-28 md:items-start md:text-left md:justify-center md:pt-16 md:pl-[7vw] md:pr-0 md:max-w-[min(40vw,560px)] md:box-content">
          <div className="inline-flex items-center gap-3 mb-6 px-5 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8A985]" />
            <span className="text-[10px] font-black text-[#F4F2ED] uppercase tracking-[0.3em]">
              Formulated for Sensitive Systems
            </span>
          </div>

          <h1
            id="hero-h1"
            data-plx-guard
            className="font-serif font-bold tracking-tight text-[#F4F2ED]"
            style={{ fontSize: 'clamp(2.4rem, 4vw, 4.25rem)', lineHeight: 1, letterSpacing: '-0.03em', textShadow: '0 2px 30px rgba(0,0,0,.35)' }}
          >
            <span className="block mb-2">Daily Nutrients, Built </span>
            <span className="block text-[#EDB696] italic font-normal">for Sensitive Systems</span>
          </h1>
          {/* BLUF: names the brand and what it is in the first 60 words of
              the page (handbook §3, §25). Phrasing reused from the
              Organization description and footer, no new claims. */}
          <p className="mt-6 mx-auto md:mx-0 max-w-2xl text-base md:text-lg text-[#F4F2ED]/90 leading-relaxed" style={{ textShadow: '0 1px 12px rgba(0,0,0,.45)' }}>
            ZebraThrive is a three-part supplement system (AM capsules, PM capsules and Daily Powder)
            made for the EDS, POTS and MCAS (zebra) community, with every ingredient form and dose
            disclosed and every confirmed excipient listed.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <a
              href="#hero-waitlist-email"
              data-plx-guard
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-[#F4F2ED] text-[#0F2A22] font-bold uppercase tracking-widest text-xs shadow-xl hover:bg-white transition-colors"
            >
              Join the Waitlist <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              href="#products"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl border border-white/40 text-[#F4F2ED] font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-colors"
            >
              See the system
            </a>
          </div>
        </div>
      </section>

      {/* WAITLIST CARD: kept OUT of the moving stage (forms are motion-exempt, PX-R5 / PX-B16).
          Static, pulled up to overlap the stage edge. */}
      <section aria-label="Join the waitlist" className="relative z-20 -mt-6 md:-mt-10 px-6 pb-12 bg-transparent">
        <div className="relative max-w-5xl mx-auto bg-white/90 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-7 md:p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.18)] grid md:grid-cols-[1.1fr_1fr] gap-8 items-center overflow-clip">
          <div>
            <div className="inline-flex items-center gap-2 self-start mb-4 px-3 py-1 rounded-full bg-[#B36B4D]/10 border border-[#B36B4D]/20">
              <Clock className="w-3 h-3 text-[#B36B4D]" aria-hidden="true" />
              <span className="text-[9px] font-black text-[#8F5238] uppercase tracking-[0.25em]">
                Pre-launch waitlist open
              </span>
            </div>
            <p className="text-xs font-black text-[#8F5238] uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" /> We see you
            </p>
            <p className="font-serif font-bold text-[#3D3733] leading-tight text-3xl lg:text-4xl">
              Wellness for the <br />
              <span className="relative inline-block min-w-[200px] h-[1.2em]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={words[currentWordIndex]}
                    initial={{ y: 15 }}
                    animate={{ y: 0 }}
                    exit={{ y: -15 }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                    className="absolute left-0 text-[#B36B4D]"
                  >
                    {words[currentWordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </p>
            <ul className="mt-6 space-y-2.5">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#B36B4D]/15 flex-shrink-0 mt-0.5" aria-hidden="true">
                    <Check className="w-3 h-3 text-[#B36B4D]" strokeWidth={3} />
                  </span>
                  <span className="text-sm text-[#3D3733] font-medium leading-snug">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 relative z-10">
            {/* Honeypot */}
            <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
              <label htmlFor="hero-website-hp">Website (leave blank)</label>
              <input id="hero-website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="relative">
              <label htmlFor="hero-waitlist-email" className="sr-only">Email address for waitlist signup</label>
              <input
                ref={emailRef}
                id="hero-waitlist-email"
                type="email"
                placeholder="Email Address"
                aria-label="Email address for waitlist signup"
                aria-invalid={emailError ? 'true' : undefined}
                aria-describedby={emailError ? 'hero-waitlist-email-error' : undefined}
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                required
                className="w-full py-5 px-6 bg-white border border-[#3D3733]/15 rounded-2xl text-[#3D3733] text-lg focus:outline-none focus:border-[#B36B4D] transition-all placeholder:text-[#8A857C]/60 scroll-mt-40"
              />
              {emailError && (
                <p id="hero-waitlist-email-error" role="alert" className="mt-2 text-sm font-medium text-[#9B2C2C]">
                  {emailError}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              style={buttonBaseStyle}
              className="w-full py-5 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onMouseEnter={(e) => {
                if (!isSubmitting) e.currentTarget.style.backgroundPosition = 'right center';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundPosition = 'left center';
              }}
            >
              {isSubmitting ? "Processing..." : "Join the Waitlist"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
