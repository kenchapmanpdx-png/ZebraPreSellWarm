import { useState, useEffect } from "react";
import WaitlistModal from "./WaitlistModal";

export default function FloatingCTA() {
  const [open, setOpen] = useState(false);
  // Mobile bar visibility: show after the hero, retract over the footer so it
  // never covers a heading or sits on the dark footer.
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const update = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      const footer = document.querySelector("footer");
      let footerInView = false;
      if (footer) {
        const r = footer.getBoundingClientRect();
        footerInView = r.top < window.innerHeight - 24;
      }
      setShowBar(pastHero && !footerInView);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      {/* Desktop: floating corner pill (plenty of room, does not cover copy) */}
      {/* Desktop: corner pill, only after the hero (the header CTA covers the top). */}
      <div
        className={`hidden md:block fixed bottom-6 right-6 z-40 transition-[opacity,transform] duration-300 ease-brand ${
          showBar ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-2"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={showBar ? 0 : -1}
          aria-hidden={showBar ? undefined : true}
          className="btn-primary"
        >
          Join Waitlist
        </button>
      </div>

      {/* Mobile: slim sticky bottom bar pinned to the very bottom edge. Appears
          after the hero and slides away over the footer, so it never lands on
          a heading mid-page the way a corner pill did. */}
      <div
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pt-2 transition-transform duration-300 ease-brand ${
          showBar ? "translate-y-0" : "translate-y-[160%]"
        }`}
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          tabIndex={showBar ? 0 : -1}
          aria-hidden={showBar ? undefined : true}
          className="btn-primary w-full"
        >
          Join Waitlist
        </button>
      </div>

      <WaitlistModal open={open} onOpenChange={setOpen} />
    </>
  );
}
