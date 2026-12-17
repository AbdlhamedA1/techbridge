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
  build: { sourcemap: true },
});
