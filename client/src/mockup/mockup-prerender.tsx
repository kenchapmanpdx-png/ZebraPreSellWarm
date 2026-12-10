import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import { HelmetProvider } from "react-helmet-async";
import MockupApp from "./MockupApp";

export async function prerender() {
  const html = renderToString(
    <HelmetProvider context={{}}>
      <Router ssrPath="/">
        <MockupApp />
      </Router>
    </HelmetProvider>,
  );
  return { html, head: { lang: "en", title: "ZebraThrive parallax mockup" } };
}
