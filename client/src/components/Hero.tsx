/* client/src/components/Hero.tsx */
import React, { useState, useRef } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Savannah } from '@/pages/Keepsakes';
import { trackLead } from '@/lib/metaPixel';
import { trackGa } from '@/lib/analytics';

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FALLBACK_ERROR =
  'Something went wrong. Please try again, or email ken@wellnessforzebras.com.';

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
  const [sent, setSent] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setEmailError('Please enter a valid email address, like name@example.com.');
      emailRef.current?.focus();
      return;
    }
    setEmailError('');
    setIsSubmitting(true);

    try {
      const hp =
        (document.getElementById('hero-website-hp') as HTMLInputElement | null)?.value || '';
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, website: hp }),
      });

      if (response.ok) {
        setSent(true);
        setEmail('');
        trackLead({ content_name: 'Hero waitlist' });
        trackGa('generate_lead', { form: 'hero' });
      } else {
        setEmailError(await readErrorMessage(response));
      }
    } catch {
      setEmailError(FALLBACK_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <section className="rt-reserve" id="waitlist">
      <Savannah />
      <div className="rt-wrap">
        <h2>
          Join the <em>waitlist.</em>
        </h2>
        <p>Get first access to the full system and founder pricing on the first batch.</p>
        <div role="status">
          {sent && (
            <div className="rt-success">
              <Check />
              You’re on the list. We’ll email you at launch.
            </div>
          )}
        </div>
        {!sent && (
          <form method="post" onSubmit={handleSubmit} noValidate>
            <div hidden>
              <label htmlFor="hero-website-hp">Website (leave blank)</label>
              <input
                id="hero-website-hp"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <div className="rt-field">
              <label htmlFor="hero-waitlist-email" className="sr-only">
                Email address
              </label>
              <input
                id="hero-waitlist-email"
                name="email"
                ref={emailRef}
                placeholder="Your email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'rt-error' : undefined}
              />
              <button className="rt-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Joining…' : 'Join the waitlist'}
                <ArrowRight size={18} />
              </button>
            </div>
            {emailError && (
              <p role="alert" id="rt-error">
                {emailError}
              </p>
            )}
            <small>We’ll email you at launch. No payment required.</small>
          </form>
        )}
        <noscript>Email ken@wellnessforzebras.com to join the waitlist.</noscript>
      </div>
    </section>
  );
}
