import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import MockupApp from "./MockupApp";
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "../index.css";
import "../styles/parallax.css";

// Mockup only: the waitlist API does not exist here.
const realFetch = window.fetch.bind(window);
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const u = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (u.includes("/api/")) {
    return Promise.resolve(new Response(JSON.stringify({ message: "Mockup preview: the waitlist form is not connected." }), { status: 400, headers: { "Content-Type": "application/json" } }));
  }
  return realFetch(input, init);
};

// Mockup only: one page. In-page anchors scroll; links to other pages do nothing.
document.addEventListener("click", (e) => {
  const a = (e.target as Element)?.closest?.("a");
  if (!a) return;
  const href = a.getAttribute("href") || "";
  if (href.startsWith("http")) return;
  const hash = href.includes("#") ? href.slice(href.indexOf("#") + 1) : "";
  if (href.startsWith("/") || href.startsWith("#")) {
    e.preventDefault();
    e.stopPropagation();
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (href === "/") window.scrollTo({ top: 0, behavior: "smooth" });
    if (hash === "hero-waitlist-email") setTimeout(() => (document.getElementById(hash) as HTMLInputElement | null)?.focus({ preventScroll: true }), 600);
  }
}, true);

const container = document.getElementById("root")!;
const app = (
  <HelmetProvider>
    <Router ssrPath="/">
      <MockupApp />
    </Router>
  </HelmetProvider>
);
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
