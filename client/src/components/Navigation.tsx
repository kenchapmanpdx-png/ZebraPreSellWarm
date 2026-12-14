import { memo, useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import WaitlistModal, { useWaitlist } from './WaitlistModal';
import Savannah from '@/pages/Savannah';

type JoinProps = { join: () => void; joined: boolean };

export function Wordmark() {
  return (
    <>
      <svg viewBox="0 0 90 94" fill="currentColor" aria-hidden="true">
        <path d="M3 56C10 34 24 8 46 1L42 12C22 22 21 45 3 56ZM2 61l6-5C0 77 22 69 27 86 16 76-4 81 2 61Z" />
        <path d="M11 52l4-4c2 25 19 18 20 45l-3-1C29 71 6 78 11 52ZM17 45l4-6c4 20 21 26 23 42C34 73 17 61 17 45ZM23 35l4-6c2 24 22 32 21 51l-3-7C40 61 24 55 23 35ZM29 26l5-6c-1 16 7 30 12 38l1 9C40 58 29 44 29 26ZM36 18l5-4c-1 15 1 24 4 31l1 9C39 44 35 29 36 18ZM43 13c3-14 11-16 11-8l-3 6-1-6-3 12-4 2ZM43 21l4-2-4 17ZM54 15c1-11 9-18 9 2l-3-2-1-7-1 7Z" />
        <path
          fillRule="evenodd"
          d="M51 17c14-4 22 23 31 34l-4 1C70 40 64 20 51 17ZM50 19l9 12 4-1 6 12-12-5-8-13ZM48 27l5 7c-4 7-6 12-4 29-6-13-2-28-1-36ZM55 37l5 4c-6 4-7 11-5 23-6-6-4-18 0-27ZM62 42l9 3-13 4c0-3 1-5 4-7ZM58 52c5-5 12-5 15-2-9 1-14 4-13 14-3-3-3-8-2-12ZM62 60c1-6 8-9 13-7-6 3-10 4-11 12ZM66 64c0-5 6-7 11-7l-1 4c-8 0-6 4-6 6ZM71 66c0-4 9 0 8-12l5-2c9 9 6 25-4 26-7 1-10-7-9-12ZM81 66c-1 5 6 1 3-3Z"
        />
      </svg>
      ZebraThrive
    </>
  );
}

export const Header = memo(function Header({ join, joined, home = false }: JoinProps & { home?: boolean }) {
  const [locationPath] = useLocation();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = header.current!;
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'));
    const scroll = () => {
      nav.classList.toggle('rt-scrolled', window.scrollY > 32);
    };
    const highlight = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const link = links.find((a) => a.hash === '#' + entry.target.id);
          if (entry.isIntersecting) link?.setAttribute('aria-current', 'location');
          else link?.removeAttribute('aria-current');
        }
      },
      { rootMargin: '-29% 0px -69% 0px' },
    );
    for (const link of links) {
      const target = document.getElementById(link.hash.slice(1));
      if (target) highlight.observe(target);
    }
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      highlight.disconnect();
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  return (
    <header ref={header} className="rt-nav" data-open={open}>
      <div className="rt-wrap">
        <a
          href={home ? "#start" : "/"}
          className="rt-logo"
          aria-label="ZebraThrive home"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </a>
        <button
          className="rt-menu"
          type="button"
          ref={trigger}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="ritual-links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav aria-label="Main" id="ritual-links" onClick={() => setOpen(false)}>
          <a href={home ? "#products" : "/#products"}>The System</a>
          <a href={home ? "#story" : "/#story"}>Our Story</a>
          <a href="/ingredients" aria-current={!home && locationPath.startsWith("/ingredients") ? "page" : undefined}>Ingredients</a>
          <a href={home ? "#quality" : "/#quality"}>Our Standards</a>
          <a href={home ? "#faq" : "/#faq"}>FAQ</a>
        </nav>
        <button
          type="button"
          className="rt-button rt-nav-join"
          onClick={() => {
            setOpen(false);
            join();
          }}
        >
          {joined ? 'On the list' : 'Join the waitlist'} <ArrowUpRight size={17} />
        </button>
      </div>
    </header>
  );
});


export default function Navigation() {
  const [open, setOpen] = useState(false);
  const waitlist = useWaitlist();
  return <div className="ritual reference-nav">
    <Header join={() => setOpen(true)} joined={waitlist.sent} />
    <WaitlistModal open={open} onOpenChange={setOpen} waitlist={waitlist} scenery={<Savannah miniature />} />
  </div>;
}
