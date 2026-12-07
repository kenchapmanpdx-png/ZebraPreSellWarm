/* client/src/App.tsx */
import { lazy, Suspense, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { queryClient } from "./lib/queryClient";
import { useMotionOK } from "@/hooks/useMotionOK";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

// Explicit Page Imports
import Home from "./pages/Home";
import TheHow from "./pages/TheHow";
import Ingredients from "./pages/Ingredients";
import IngredientPage from "./pages/IngredientPage";
import PreorderPage from "./pages/PreorderPage";
import OurPromise from "./pages/OurPromise";
import Excipients from "@/pages/Excipients";
import ClusterHubPage from "@/pages/ClusterHubPage";
import { CLUSTER_HUBS } from "@/data/clusterHubs";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Shipping from "./pages/Shipping";
import Contact from "./pages/Contact";
import NotFound from "./pages/not-found";

// Internal design-review page. Dev server only: never bundled or routed in
// production builds (it shows retired components and superseded ingredients).
const Showcase = import.meta.env.DEV ? lazy(() => import("./pages/Showcase")) : null;

/**
 * ScrollToTop - fires on every route change to bring the user to the top
 * of the new page. Without this, wouter's client-side navigation preserves
 * the previous scroll position, which is jarring when jumping between pages.
 * Hash anchors (e.g., /#story) are preserved - only path changes trigger
 * the scroll.
 */
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    // If the URL has a hash, let the browser handle anchor scroll.
    if (typeof window !== "undefined" && window.location.hash) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location]);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/the-how" component={TheHow} />
      <Route path="/ingredients" component={Ingredients} />
      <Route path="/ingredients/:id" component={IngredientPage} />
      <Route path="/preorder" component={PreorderPage} />
      <Route path="/our-promise" component={OurPromise} />
      <Route path="/excipients" component={Excipients} />
      {CLUSTER_HUBS.map((h) => (
        <Route key={h.path} path={h.path}>
          <ClusterHubPage hub={h} />
        </Route>
      ))}
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/shipping" component={Shipping} />
      <Route path="/contact" component={Contact} />
      {Showcase ? (
        <Route path="/showcase">
          <Suspense fallback={<div className="min-h-screen bg-[#EBE8E1]" />}>
            <Showcase />
          </Suspense>
        </Route>
      ) : null}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // One flag for every engine (DESIGN.md): framer follows <html data-motion>.
  const motionOK = useMotionOK();
  return (
    <QueryClientProvider client={queryClient}>
      {/* Honor the site motion switch / OS "reduce motion" (WCAG 2.3.3). Before
          hydration finishes motionOK is false, so nothing moves early. */}
      <MotionConfig reducedMotion={motionOK ? "never" : "always"}>
        <div className="zt-grain" aria-hidden="true" />
        <ScrollToTop />
        <Router />
        <Toaster />
      </MotionConfig>
      <Analytics />
      <SpeedInsights />
    </QueryClientProvider>
  );
}

export default App;
