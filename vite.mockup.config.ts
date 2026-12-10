// Local parallax mockup build: homepage only, relative paths, no analytics.
// Output: dist/mockup (not deployed; Vercel builds with vite.config.ts).
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { vitePrerenderPlugin } from "vite-prerender-plugin";

function mockupHtml(): Plugin {
  return {
    name: "zt-mockup-html",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html
          .replace(/<script src="\/js\/analytics-init\.js"[^>]*><\/script>/, "")
          .replace(/<script src="https:\/\/analytics\.ahrefs\.com[^>]*><\/script>/, "")
          .replace('src="/js/tier.js"', 'src="./js/tier.js"')
          .replace(`<script type="module" src="/src/main.tsx"></script>`, `<script type="module" src="/src/mockup/mockup-main.tsx"></script>`)
          .replace(/<link rel="icon"[^>]*>/g, "");
      },
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [
    mockupHtml(),
    react(),
    vitePrerenderPlugin({
      renderTarget: "#root",
      prerenderScript: path.resolve(import.meta.dirname, "client/src/mockup/mockup-prerender.tsx"),
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: { outDir: path.resolve(import.meta.dirname, "dist/mockup"), emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
