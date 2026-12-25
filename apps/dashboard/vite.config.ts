import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves the dashboard from a subpath, so the base is set at build
// time; local dev and preview keep the root.
const pagesBase = process.env.PAGES_BASE_PATH;

export default defineConfig({
  base: pagesBase ? `${pagesBase}/dashboard/` : "/",
  plugins: [react()],
  server: { port: 5174 },
  preview: { port: 4174 },
  // The design system ships TypeScript source; let Vite compile it as source.
  optimizeDeps: { exclude: ["@techbridge/ui"] },
  build: {
    target: "es2022",
    // Source maps are a debugging aid, not a deliverable: they tripled the
    // published payload and exposed the whole source tree.
    sourcemap: false,
    // Preload only the chunks a route actually needs; the polyfill is dead
    // weight for the browsers this app supports.
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        // React and the router change far less often than app code, so they get
        // their own long-lived chunks instead of being re-downloaded on every
        // route change.
        manualChunks(id: string) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/scheduler")) {
            return "react-dom";
          }
          if (id.includes("node_modules/react-router")) return "router";
          if (id.includes("node_modules/react/")) return "react";
          return undefined;
        },
      },
    },
  },
});
