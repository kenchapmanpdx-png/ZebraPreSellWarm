/* Parallax mockup shell: renders the homepage only (no router, no analytics).
   Local preview build, not used by the production app. */
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import Home from "@/pages/Home";

export default function MockupApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <Home />
        <Toaster />
      </MotionConfig>
    </QueryClientProvider>
  );
}
