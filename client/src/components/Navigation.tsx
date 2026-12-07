/* client/src/components/Navigation.tsx
 *
 * Header (Playbook §11, DESIGN.md):
 * - Fixed height. Only background, border, shadow and position change.
 * - Prerender / no-JS state is the opaque header.
 * - Hides on scroll down, returns on scroll up, stays while it holds focus.
 *   Under reduced motion it never hides.
 * - Mobile menu is a native <dialog>: focus trap, Esc, inert page for free.
 */
import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import WaitlistModal from "./WaitlistModal";
import { useMotionOK } from "@/hooks/useMotionOK";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

const navLinks = [
  { name: "Our Purpose", href: "/#story" },
  { name: "Ingredients", href: "/ingredients" },
  { name: "Excipients", href: "/excipients" },
  // { name: "The How", href: "/the-how" }, // hidden 2026-05-12 until ready
  { name: "Our Promise", href: "/our-promise" },
];

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [location] = useLocation();
  const motionOK = useMotionOK();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      // Hide only after the hero, only when scrolling down, never under reduce.
      setHidden(motionOK && y > 480 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y < 480) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [motionOK]);

  // Drive the native dialog from state.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location === "/") {
      e.preventDefault();
      scrollToTop();
    }
  };

  const openWaitlist = () => {
    setMenuOpen(false);
    setModalOpen(true);
  };

  const isActive = (href: string) => location === href;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 h-[72px] md:h-20 focus-within:translate-y-0 transition-[transform,background-color,border-color,box-shadow] duration-500 ease-brand border-b ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "bg-[#EBE8E1]/85 backdrop-blur-xl border-[color:var(--zt-line)] shadow-[0_1px_0_rgba(61,55,51,0.04),0_6px_24px_rgba(61,45,36,0.06)]"
            : "bg-[#EBE8E1] border-transparent"
        }`}
        style={{ zIndex: "var(--z-nav)" }}
      >
        <nav aria-label="Main" className="max-w-7xl h-full mx-auto px-5 md:px-8 flex items-center justify-between gap-6">
          {/* LOGO */}
          <Link
            href="/"
            onClick={handleLogoClick}
            aria-label="ZebraThrive home"
            className="flex items-center gap-2.5 min-h-[44px] group"
          >
            {/* Decorative mark. The "Z" is CSS content, not DOM text, so the
                link's visible text ("ZebraThrive") stays inside its accessible
                name ("ZebraThrive home") per WCAG 2.5.3. */}
            <div
              aria-hidden="true"
              className="w-8 h-8 bg-[#3D3733] rounded-lg flex items-center justify-center text-[#EBE8E1] font-serif font-bold text-lg transition-colors duration-300 ease-brand group-hover:bg-[#8F5238] before:content-['Z']"
            />
            <span className="font-serif font-bold text-[1.375rem] md:text-2xl text-[#3D3733] tracking-tight">
              Zebra<span className="text-[#A4613A]">Thrive</span>
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <ul className="hidden md:flex items-center gap-9">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`relative inline-flex min-h-[44px] items-center text-[0.8125rem] font-semibold tracking-[0.04em] transition-colors duration-300 ease-brand after:absolute after:left-0 after:right-0 after:bottom-2.5 after:h-px after:bg-[#8F5238] after:origin-left after:transition-transform after:duration-300 after:ease-brand ${
                    isActive(link.href)
                      ? "text-[#3D3733] after:scale-x-100"
                      : "text-[#5D5752] hover:text-[#3D3733] after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          {/* DESKTOP CTA */}
          <button type="button" onClick={openWaitlist} className="hidden md:inline-flex btn-primary btn-sm">
            Join Waitlist
          </button>

          {/* MOBILE MENU TOGGLE - 48px target */}
          <button
            type="button"
            className="md:hidden -mr-2 flex h-12 w-12 flex-col items-center justify-center gap-[6px]"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="block h-[1.5px] w-6 bg-[#3D3733]" aria-hidden="true" />
            <span className="block h-[1.5px] w-6 bg-[#3D3733]" aria-hidden="true" />
            <span className="block h-[1.5px] w-4 self-end mr-3 bg-[#3D3733]" aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* MOBILE MENU: native dialog, top layer, Esc closes, focus trapped. */}
      <dialog
        id="mobile-menu"
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => setMenuOpen(false)}
        className="zt-sheet m-0 max-h-none w-screen max-w-none bg-[#EBE8E1] p-0 text-[#3D3733] backdrop:bg-[#3D3733]/30"
      >
        <div className="flex h-full flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex h-[72px] items-center justify-between">
            <span className="font-serif font-bold text-[1.375rem] tracking-tight">
              Zebra<span className="text-[#A4613A]">Thrive</span>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="-mr-2 flex h-12 w-12 items-center justify-center"
            >
              <span className="relative block h-6 w-6" aria-hidden="true">
                <span className="absolute left-0 top-1/2 block h-[1.5px] w-6 -translate-y-1/2 rotate-45 bg-[#3D3733]" />
                <span className="absolute left-0 top-1/2 block h-[1.5px] w-6 -translate-y-1/2 -rotate-45 bg-[#3D3733]" />
              </span>
            </button>
          </div>

          <ul className="mt-6 border-t border-[color:var(--zt-line)]">
            {navLinks.map((link) => (
              <li key={link.name} className="border-b border-[color:var(--zt-line)]">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="flex min-h-[64px] items-center justify-between font-serif text-[1.75rem] font-bold tracking-tight"
                >
                  {link.name}
                  <ArrowRight className="h-5 w-5 text-[#8F5238]" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <button type="button" onClick={openWaitlist} className="btn-primary mt-auto w-full">
            Join Waitlist
          </button>
        </div>
      </dialog>

      {/* Shared waitlist popup, opened by either desktop or mobile CTA */}
      <WaitlistModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
