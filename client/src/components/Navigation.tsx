/* client/src/components/Navigation.tsx */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import WaitlistModal from "./WaitlistModal";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

export default function Navigation({ overDark = false }: { overDark?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [location] = useLocation();
  // Over the dark parallax hero (mockup): light text until the bar turns solid.

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Our Purpose", href: "/#story" },
    { name: "Ingredients", href: "/ingredients" },
    { name: "Excipients", href: "/excipients" },
    // { name: "The How", href: "/the-how" }, // hidden 2026-05-12 until ready
    // { name: "Quality", href: "/#quality" }, // hidden
    // { name: "Formulas", href: "/#products" }, // hidden
    { name: "Our Promise", href: "/our-promise" },
    // { name: "Reserve", href: "/preorder" }, // hidden
  ];

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location === "/") {
      e.preventDefault();
      scrollToTop();
    }
    // else: let the Link navigate; scroll-to-top is handled by useScrollToTop in App
  };

  const openWaitlist = () => {
    setIsOpen(false); // close mobile menu if open
    setModalOpen(true);
  };

  return (
    <>
      <nav
        aria-label="Main"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#EBE8E1]/80 backdrop-blur-xl border-b border-white/20 py-4"
            : "bg-transparent py-6"
        }`}
      >
        <div className={`max-w-7xl mx-auto px-6 flex items-center justify-between ${overDark && !scrolled ? "nav-on-dark" : ""}`}>
          {/* LOGO */}
          <Link
            href="/"
            onClick={handleLogoClick}
            aria-label="ZebraThrive home"
            className="flex items-center gap-2 cursor-pointer group"
          >
            {/* Decorative mark. The "Z" is CSS content, not DOM text, so the
                link's visible text ("ZebraThrive") stays inside its accessible
                name ("ZebraThrive home") per WCAG 2.5.3. */}
            <div
              aria-hidden="true"
              className="w-8 h-8 bg-[#3D3733] rounded-lg flex items-center justify-center text-[#EBE8E1] font-serif font-bold text-lg group-hover:bg-[#B36B4D] transition-colors before:content-['Z']"
            />
            <span className="font-serif font-bold text-2xl text-[#3D3733] tracking-tight">
              Zebra<span className="text-[#A4613A]">Thrive</span>
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-xs font-bold uppercase tracking-[0.15em] transition-colors relative group ${
                  location === link.href ? "text-[#7A452F]" : "text-[#5D5752] hover:text-[#7A452F]"
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-1 left-0 h-[1px] bg-[#B36B4D] transition-all duration-300 ${
                    location === link.href ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            ))}
          </div>

          {/* DESKTOP CTA - opens waitlist modal */}
          <div className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={openWaitlist}
              className="px-6 py-2.5 bg-[#0F2A22] hover:bg-[#B36B4D] text-white text-xs font-bold uppercase tracking-[0.2em] rounded-full transition-all hover:scale-105 shadow-lg"
            >
              Join Waitlist
            </button>
          </div>

          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            className="md:hidden text-[#3D3733] p-2 -mr-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>

        {/* MOBILE MENU OVERLAY */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 w-full bg-[#EBE8E1] border-t border-[#3D3733]/10 shadow-2xl md:hidden p-6 flex flex-col gap-6"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-bold uppercase tracking-[0.2em] text-[#3D3733]"
                >
                  {link.name}
                </Link>
              ))}
              <button
                type="button"
                onClick={openWaitlist}
                className="w-full py-4 bg-[#0F2A22] text-white font-bold uppercase tracking-[0.2em] rounded-xl active:bg-[#B36B4D] text-center"
              >
                Join Waitlist
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Shared waitlist popup, opened by either desktop or mobile CTA */}
      <WaitlistModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
