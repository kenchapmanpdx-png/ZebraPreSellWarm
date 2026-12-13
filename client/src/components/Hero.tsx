/* client/src/components/Hero.tsx */
import type { useWaitlist } from './WaitlistModal';
import { ArrowRight, Check } from 'lucide-react';
import Savannah from '@/pages/Savannah';

type Props = { waitlist: ReturnType<typeof useWaitlist>; modalOpen: boolean };

export default function Hero({ waitlist, modalOpen }: Props) {
  const { sent, pending: isSubmitting, email, update, error: emailError, submit } = waitlist;
  return (
    <section className="rt-reserve" id="waitlist">
      <Savannah suspended={modalOpen} />
      <div className="rt-wrap">
        <h2>
          {sent ? <>You’re on <em>the list.</em></> : <>Join the <em>waitlist.</em></>}
        </h2>
        {!sent && <p>Get first access to the full 30-day set and founder pricing on the first batch.</p>}
        <div role={modalOpen ? undefined : "status"}>
          {sent && (
            <div className="rt-success">
              <Check />
              We’ll email you at launch with first access and founder pricing.
            </div>
          )}
        </div>
        {!sent && (
          <form method="post" onSubmit={(e) => submit(e, false)} noValidate>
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
                placeholder="Your email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                readOnly={isSubmitting}
                onChange={(e) => update(e.target.value)}
                aria-invalid={!!emailError}
                aria-describedby={emailError && !modalOpen ? 'rt-error' : undefined}
              />
              <button className="rt-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Joining…' : 'Join the waitlist'}
                <ArrowRight size={18} />
              </button>
            </div>
            {emailError && !modalOpen && (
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
