import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
  preview: { port: 4174 },
  // The design system ships TypeScript source; let Vite compile it as source.
  optimizeDeps: { exclude: ["@techbridge/ui"] },
  build: { sourcemap: true },
});
