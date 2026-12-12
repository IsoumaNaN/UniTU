import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  worker: {
    format: "es",
  },
  build: {
    target: "es2022",
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, "/");
          if (!norm.includes("node_modules")) return undefined;

          if (
            norm.includes("/codemirror/") ||
            norm.includes("/@codemirror/") ||
            norm.includes("/@lezer/")
          ) {
            return "codemirror";
          }
          if (norm.includes("/cytoscape/")) {
            return "cytoscape";
          }
          if (norm.includes("/katex/")) {
            return "katex";
          }
          if (norm.includes("/shiki/") || norm.includes("/@shikijs/")) {
            return "shiki";
          }
          if (
            norm.includes("/react/") ||
            norm.includes("/react-dom/") ||
            norm.includes("/react-router") ||
            norm.includes("/scheduler/")
          ) {
            return "react-vendor";
          }
          return undefined;
        },
      },
    },
  },
});
