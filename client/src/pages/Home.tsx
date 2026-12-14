import { Header, Wordmark } from '@/components/Navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  FlaskConical,
  Leaf,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Waves,
} from 'lucide-react';
import WaitlistModal, { useWaitlist } from '@/components/WaitlistModal';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import IngredientLinks from '@/components/IngredientLinks';
import Hero from '@/components/Hero';
import Capsule from './Capsule';
import Daylight from './Daylight';
import { followScroll } from './followScroll';
import { Heartline } from './Keepsakes';
import Savannah from './Savannah';
import TurningBottle from './TurningBottle';
import '@fontsource-variable/playfair-display/wght-italic.css';
import './ritual.css';
import './atelier.css';
import { usePassage } from './usePassage';
import './journey.css';
import './fieldnotes.css';

const parts = [
  {
    name: 'AM Capsules',
    icon: Sun,
    size: '90 capsules',
    text: 'B vitamins, D3, K2, copper and manganese start the day. Pine bark, grape seed and zinc carnosine are split between morning and evening.',
  },
  {
    name: 'Daily Powder',
    icon: Waves,
    size: '60 scoops',
    text: 'Two scoops a day provide magnesium, vitamin C, taurine, PEA, quercetin phytosome and chlorogenic acid.',
  },
  {
    name: 'PM Capsules',
    icon: Moon,
    size: '90 capsules',
    text: 'The evening blend includes nicotinamide riboside, L-theanine, pantothenic acid, biotin, selenium, boron and molybdenum.',
  },
];

const quality = [
  [
    'Ingredient forms and doses',
    'We name the exact form of each active ingredient and publish the amount in the daily serving. For example, the AM serving includes 1,000 mcg of vitamin B12 as methylcobalamin.',
    '/ingredients',
    'See all 26 ingredients',
  ],
  [
    'Excipients and carriers',
    'The shell is plant-based HPMC. We use rice hull concentrate and L-leucine instead of magnesium stearate. We’re still confirming some carriers with suppliers.',
    '/excipients',
    'Review confirmed and pending details',
  ],
  [
    'Manufacturing and testing',
    'Before production, each ingredient lot will be checked against its Certificate of Analysis and our written specifications. Our manufacturer will test each finished batch before release.',
    '/our-promise',
    'Read our quality commitments',
  ],
];

type JoinProps = { join: () => void; joined: boolean };

function Welcome({ join, joined, choose }: JoinProps & { choose: (index: number) => void }) {
  return (
    <>
      <section className="rt-intro" data-plx-stage="morning">
        <div className="rt-wrap">
          <div className="rt-message" data-plx-guard="">
            <div className="rt-kicker">
              <span />
              For the zebra community
            </div>
            <h1>
              Daily nutrients,
              <br />
              built for{' '}
              <em>
                sensitive
                <br />
                <span className="rt-script">
                  systems.
                  <svg
                    viewBox="0 0 300 26"
                    preserveAspectRatio="none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      pathLength="1"
                      d="M3 21 Q118 -3 283 10 C302 11 299 13 284 13 Q176 10 108 21"
                      stroke="currentColor"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </em>
            </h1>
            <p>
              ZebraThrive is a three-part supplement system for the EDS, POTS and MCAS community.
              See the form and daily dose of all 26 active ingredients.
            </p>
            <div className="rt-actions">
              <button className="rt-button" type="button" onClick={join}>
                {joined ? 'On the list' : 'Join the waitlist'} <ArrowRight size={19} />
              </button>
              <a className="rt-link" href="#products">
                Explore the system
              </a>
            </div>
            <div className="rt-note">
              <Check size={16} />{' '}
              {joined
                ? 'We’ll email you at launch.'
                : 'First access and founder pricing on the first batch'}
            </div>
          </div>
        </div>
        <div className="rt-still" data-plane="products">
          <picture>
            <source srcSet="/ritual/morning-small.webp" media="(max-width: 760px)" />
            <img
              loading="eager"
              {...{ fetchpriority: 'high' }}
              src="/ritual/morning.webp"
              width="1536"
              height="1024"
              alt="ZebraThrive AM capsules, Daily Powder and PM capsules in amber bottles on sunlit stone"
            />
          </picture>
          <Daylight />
          {parts.map(({ name }, i) => (
            <a
              key={name}
              className={'rt-spot rt-spot-' + i}
              href="#products"
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                choose(i);
              }}
              aria-label={'Explore ' + name}
            >
              <span className="rt-sheen" aria-hidden="true" />
              <span className="rt-hint" aria-hidden="true">
                <span>{name}</span>
                <Plus size={17} strokeWidth={2} />
              </span>
            </a>
          ))}
        </div>
      </section>
      <div className="rt-proof">
        <div className="rt-wrap">
          <a href="#ingredients" onClick={openIngredientIndex}>
            <Leaf />
            26 active ingredients
          </a>
          <a href="/ingredients">
            <CircleCheck />
            View all daily doses
          </a>
          <a href="/our-promise">
            <FlaskConical />
            No proprietary blends
          </a>
          <a href="/excipients">
            <ShieldCheck />
            Excipients and pending details
          </a>
        </div>
      </div>
    </>
  );
}

function openIngredientIndex() {
  const list = document.querySelector<HTMLDetailsElement>('#ingredients details');
  if (list) list.open = true;
}

export default function Home() {
  const waitlist = useWaitlist();
  const routine = usePassage(parts.length);
  const { index: selected, choose } = routine;
  const study = usePassage(quality.length + 1);
  const panel = study.index;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = root.current!;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const staticMode = new URLSearchParams(location.search).get('tier') === 'C';
    const constrained = (navigator.hardwareConcurrency || 4) <= 2 || staticMode;
    let stopScroll: (() => void) | undefined;
    const update = () => {
      const enabled = !mq.matches && !constrained;
      page.toggleAttribute('data-motion', enabled);
      // Low-power devices still follow the routine, without the particle
      // animation. The OS motion preference always opts out of pinning.
      page.toggleAttribute('data-tour', !mq.matches && !staticMode);
      stopScroll?.();
      stopScroll = enabled ? followScroll(page) : undefined;
    };
    update();
    mq.addEventListener('change', update);
    const focus = () => {
      if (location.hash === '#ingredients') openIngredientIndex();
      if (location.hash === '#hero-waitlist-email')
        document.getElementById('hero-waitlist-email')?.focus();
    };
    focus();
    window.addEventListener('hashchange', focus);
    return () => {
      window.removeEventListener('hashchange', focus);
      mq.removeEventListener('change', update);
      stopScroll?.();
    };
  }, []);
  const join = useCallback(() => setOpen(true), []);
  return (
    <div ref={root} id="start" className="ritual">
      <Header home join={join} joined={waitlist.sent} />
      <main id="main-content">
        <Welcome join={join} choose={(i) => choose(i, true)} joined={waitlist.sent} />
        <section id="story" className="rt-story">
          <div className="rt-wrap rt-pair">
            <figure>
              <div className="rt-portrait">
                <img
                  src="/images/ken-and-ava.webp"
                  srcSet="/images/ken-and-ava-600.webp 600w, /images/ken-and-ava.webp 1153w"
                  sizes="(max-width: 860px) 90vw, 42vw"
                  loading="lazy"
                  width={1153}
                  height={768}
                  alt="Ken Chapman with his daughter Ava at the beach"
                />
              </div>
              <Heartline />
              <figcaption>Ken &amp; Ava</figcaption>
            </figure>
            <div>
              <div className="rt-kicker">
                <span />
                Our story
              </div>
              <h2>
                It started with Ava.
              </h2>
              <p>
                My daughter Ava lives with scoliosis, hEDS, POTS and MCAS. Finding a supplement she
                could tolerate meant reading every label, right down to the ingredients in the
                capsule shell.
              </p>
              <p>
                I started ZebraThrive so other families could check the same details in one place,
                including what we’re still waiting for suppliers to confirm.
              </p>
              <blockquote>
                “If it’s not good enough for Ava, it’s not good enough for you. And it’s not going
                in.”
              </blockquote>
              <div className="rt-byline">
                Ken Chapman <span>Founder, ZebraThrive</span>
              </div>
            </div>
          </div>
        </section>
        <section
          id="products"
          ref={routine.track}
          tabIndex={-1}
          aria-labelledby="routine-heading"
          className="rt-track"
        >
          <div className="rt-formula rt-stage" data-part={selected} data-plx-stage="capsule">
            <div className="rt-wrap rt-pair">
              <div className="rt-system">
                <div className="rt-system-head">
                  <div className="rt-kicker">
                    <span />
                    The daily system
                  </div>
                  <h2 id="routine-heading">
                    Three parts. <br />
                    <span>One routine.</span>
                  </h2>
                  <p className="rt-routine">One 30-day set. Powder in the morning and evening.</p>
                </div>
                <div className="rt-steps" role="group" aria-label="Daily products">
                  {parts.map(({ name, icon: Icon }, i) => (
                    <button
                      key={name}
                      type="button"
                      aria-controls={'part-' + i}
                      aria-pressed={selected === i}
                      onClick={() => choose(i)}
                    >
                      <Icon size={19} />
                      {name}
                    </button>
                  ))}
                </div>
                <div className="rt-copy">
                  {parts.map(({ name, text, size }, i) => (
                    <div key={name} id={'part-' + i} aria-hidden={i !== selected}>
                      <h3>
                        {name}
                        <span>{size}</span>
                      </h3>
                      <p>{text}</p>
                    </div>
                  ))}
                </div>
                <a href="/ingredients" className="rt-link">
                  Explore the ingredients <ArrowUpRight size={17} />
                </a>
              </div>
              <Capsule selected={selected} options={parts} choose={choose} />
            </div>
            <i className="rt-thread" aria-hidden="true" />
          </div>
        </section>
        <section className="rt-herd">
          <img
            loading="lazy"
            width="1774"
            height="887"
            src="/ritual/herd.webp"
            alt="Two zebras standing close together in the morning light"
          />
          <div className="rt-motes" aria-hidden="true">
            {Array.from({ length: 23 }, (_, i) => (
              <i
                key={i}
                style={{ left: 39 + ((i * 13) % 55) + '%', top: ((i * i * 37) % 99) + '%' }}
              />
            ))}
          </div>
          <div className="rt-wrap">
            <div>
              <h2>
                Sometimes, <br />
                it’s a <em>zebra.</em>
              </h2>
              <p>
                Medical students learn to think of horses when they hear hoofbeats. The zebra has
                become a symbol for people whose rare conditions are easy to overlook.
              </p>
              <p>If that’s you or someone you love, welcome to the herd.</p>
            </div>
          </div>
        </section>
        <section
          id="quality"
          ref={study.track}
          aria-labelledby="quality-heading"
          className="rt-track"
        >
          <div className="rt-standards rt-stage" data-face={panel}>
            <div className="rt-wrap rt-pair">
              <div className="rt-explainer">
                <div className="rt-kicker">
                  <span />
                  Our standards
                </div>
                <h2 id="quality-heading">
                  Read past the front label.
                </h2>
              </div>
              <TurningBottle face={panel} onFace={study.choose} />
              <div className="rt-notes">
                <div className="rt-chapters" role="group" aria-label="Explore the label">
                  {['Front', 'Ingredients', 'Excipients', 'Testing'].map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={panel === i}
                      onClick={() => study.choose(i)}
                      aria-controls={'note-' + i}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="rt-copy">
                  <div id="note-0" aria-hidden={panel !== 0}>
                    <h3>What’s in a capsule?</h3>
                    <p>
                      When you’re sensitive to what goes into a supplement, the smallest details can
                      change your decision.
                    </p>
                    <button
                      className="rt-link"
                      type="button"
                      tabIndex={panel ? -1 : 0}
                      onClick={(event) => {
                        study.choose(1);
                        event.currentTarget
                          .closest('.rt-notes')
                          ?.querySelector<HTMLButtonElement>('.rt-chapters button:nth-child(2)')
                          ?.focus({ preventScroll: true });
                      }}
                    >
                      Look inside the AM bottle <ArrowRight size={17} />
                    </button>
                  </div>
                  {quality.map(([name, text, url, link], i) => (
                    <div key={name} id={'note-' + (i + 1)} aria-hidden={panel !== i + 1}>
                      <h3>{name}</h3>
                      <p>{text}</p>
                      <a className="rt-link" href={url} tabIndex={panel === i + 1 ? 0 : -1}>
                        {link} <ArrowUpRight size={17} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <i className="rt-thread" aria-hidden="true" />
          </div>
        </section>
        <div id="ingredients" className="rt-index rt-wrap">
          <details>
            <summary>
              <span>
                All <em>26</em> active ingredients
              </span>
              <Plus aria-hidden="true" />
            </summary>
            <IngredientLinks />
          </details>
        </div>
        <FAQ />
        <Hero waitlist={waitlist} modalOpen={open} />
      </main>
      <Footer
        brand={
          <a className="rt-logo" href="#start">
            <Wordmark />
          </a>
        }
      />
      <WaitlistModal
        scenery={<Savannah miniature />}
        waitlist={waitlist}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}
