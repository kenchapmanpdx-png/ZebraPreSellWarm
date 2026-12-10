import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "./index.css";
import "./styles/parallax.css";

const container = document.getElementById("root")!;
const app = (
  <HelmetProvider>
    <App />
  </HelmetProvider>
);

// If the root has prerendered content, hydrate; otherwise render fresh
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
