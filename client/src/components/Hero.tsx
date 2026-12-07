/* client/src/components/Hero.tsx */
import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { ArrowRight, Check, Pause, Play } from 'lucide-react';
import heroProductImage from '@assets/hero-product.webp';
import heroProductImage800 from '@assets/hero-product-800.webp';
import { trackLead } from "@/lib/metaPixel";
import { trackGa } from "@/lib/analytics";
import { useMotionOK } from "@/hooks/useMotionOK";
import ZebraWalk from "./ZebraWalk";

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
  const motionOK = useMotionOK();
  // Always starts at 0 so the prerendered word matches the first client render.
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);

  // Rotate only after mount, only under the "full" motion flag, never while
  // paused, and stop after WORD_ROTATIONS passes. The pause control satisfies
  // WCAG 2.2.2 (auto-updating content longer than 5 s).
  useEffect(() => {
    if (!motionOK || paused || done) return;
    const maxTicks = WORDS.length * WORD_ROTATIONS;
    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks += 1;
      setCurrentWordIndex((prev) => (prev + 1) % WORDS.length);
      if (ticks >= maxTicks) {
        window.clearInterval(interval);
        setDone(true);
      }
    }, WORD_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [motionOK, paused, done]);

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

  const benefits = [
    "Founder pricing locked in for first batch",
    "First access when bottles ship",
    "No spam, ever - one email at launch",
  ];

  const rotating = motionOK && !done;

  // Magnetic primary CTA (hero only, fine pointer, full motion): the button
  // leans up to 6px toward the cursor and springs back on leave.
  const magnetic = {
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!motionOK || e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
      e.currentTarget.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    },
    onPointerLeave: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.style.transform = '';
    },
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative bg-[#EBE8E1] pt-[104px] md:pt-[136px] pb-20 md:pb-28 px-5 md:px-8"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">

        {/* LEFT: promise, BLUF, the one action. Static: the H1 is an LCP candidate. */}
        <div className="md:col-span-6">
          <h1 id="hero-heading" className="zt-h1 font-serif font-bold text-[#3D3733]">
            <span className="block zt-in">Daily Nutrients, Built </span>
            <span className="block zt-in text-[#B36B4D] italic font-normal" style={{ "--in": "140ms" } as React.CSSProperties}>for Sensitive Systems</span>
          </h1>
          {/* BLUF: names the brand and what it is in the first 60 words of
              the page (handbook §3, §25). Phrasing reused from the
              Organization description and footer, no new claims. */}
          <p className="zt-lead zt-in mt-6 max-w-[36rem] text-[#5D5752]" style={{ "--in": "300ms" } as React.CSSProperties}>
            ZebraThrive is a three-part supplement system (AM capsules, PM capsules and Daily Powder)
            made for the EDS, POTS and MCAS (zebra) community, with every ingredient form and dose
            disclosed and every confirmed excipient listed.
          </p>

          {/* CTA group: motion-exempt zone (form, error, benefits). */}
          <div className="zt-in mt-10 max-w-[34rem]" style={{ "--in": "460ms" } as React.CSSProperties}>
            <div className="flex items-center gap-2">
              <p className="font-serif font-bold text-[#3D3733] text-2xl md:text-[1.75rem] leading-tight">
                <span>Wellness for the </span>
                <span className="sr-only">
                  unseen, disbelieved, dismissed, frustrated, fighting alone, overlooked, rare and resilient.
                </span>
                {/* All words share one grid cell, so the line reserves the
                    widest word and never shifts. Decorative for AT. */}
                <span aria-hidden="true" className="inline-grid align-bottom overflow-hidden pb-[0.12em] -mb-[0.12em] text-[#B36B4D]">
                  {WORDS.map((w, i) => (
                    <span
                      key={w}
                      className={`[grid-area:1/1] whitespace-nowrap ${i === currentWordIndex ? 'zt-word-in' : 'invisible'}`}
                    >
                      {w}
                    </span>
                  ))}
                </span>
              </p>
              {rotating && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  aria-label={paused ? 'Play rotating words' : 'Pause rotating words'}
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-[#6B655F] transition-colors duration-300 ease-brand hover:bg-[#3D3733]/5 hover:text-[#3D3733]"
                >
                  {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="relative mt-5" aria-label="Join the pre-launch waitlist">
              {/* Honeypot */}
              <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
                <label htmlFor="hero-website-hp">Website (leave blank)</label>
                <input id="hero-website-hp" type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <label htmlFor="hero-waitlist-email" className="block text-sm font-semibold text-[#3D3733] mb-2">
                Email for the pre-launch waitlist
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={emailRef}
                  id="hero-waitlist-email"
                  type="email"
                  inputMode="email"
                  placeholder="name@example.com"
                  aria-invalid={emailError ? 'true' : undefined}
                  aria-describedby={emailError ? 'hero-waitlist-email-error' : undefined}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  required
                  className="min-h-[52px] w-full flex-1 rounded-full border border-[color:var(--zt-line-control)] bg-[#FBF9F5] px-6 text-base text-[#3D3733] placeholder:text-[#6B655F] transition-[border-color,box-shadow] duration-300 ease-brand focus:outline-none focus:border-[#8F5238] focus:ring-2 focus:ring-[#B36B4D]/30"
                />
                <button type="submit" disabled={isSubmitting} className="btn-primary min-h-[52px]" {...magnetic}>
                  {isSubmitting ? "Joining..." : "Join the Waitlist"}
                  <ArrowRight size={16} aria-hidden="true" className="btn-arrow" />
                </button>
              </div>
              {emailError && (
                <p id="hero-waitlist-email-error" role="alert" className="mt-2 text-sm font-medium text-[#9B2C2C]">
                  {emailError}
                </p>
              )}
            </form>

            <ul className="mt-5 grid gap-2">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[0.9375rem] leading-snug text-[#5D5752]">
                  <Check className="mt-[3px] h-4 w-4 flex-shrink-0 text-[#8F5238]" strokeWidth={2.5} aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT: product image (LCP on desktop). Frame opens with a clip +
            settle on load (never opacity), then the photo drifts and zooms
            as the hero scrolls away. */}
        <figure className="md:col-span-6">
          <div className="zt-hero-frame zt-hero-drift [overflow:clip] rounded-[var(--radius-media)] bg-[#F2F0EA] shadow-[var(--zt-shadow-lg)]">
            <img
              src={heroProductImage}
              srcSet={`${heroProductImage800} 800w, ${heroProductImage} 1388w`}
              sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
              alt="ZebraThrive system: AM capsules, PM capsules, and Daily Powder"
              width={1388}
              height={1133}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full"
            />
          </div>
        </figure>
      </div>

      {/* Small zebra crossing the bottom of the hero (decorative). */}
      <ZebraWalk />
    </section>
  );
}
