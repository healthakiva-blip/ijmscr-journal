import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import pmContent from "./script/vite-plugin-content";

export default defineConfig({
  plugins: [react(), pmContent()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  base: process.env.VITE_PREVIEW === "1" ? "./" : "/",
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "react";
          if (id.includes("node_modules/@radix-ui")) return "radix";
          if (id.includes("node_modules/lucide-react")) return "icons";
          if (id.includes("node_modules/gsap") || id.includes("node_modules/@gsap")) return "motion";
        },
      },
    },
  },
  ssr: {
    noExternal: ["wouter", "lucide-react", "gsap", "@gsap/react"],
  },
  server: {
    fs: { strict: true, deny: ["**/.*"] },
  },
});
