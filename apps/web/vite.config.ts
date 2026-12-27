import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    tanstackStart(),
    react(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    // Workspace peers also resolve React for the desktop app. Use this app's
    // runtime consistently across the router, renderer and optional R3F scene.
    dedupe: ["react", "react-dom"],
  },
  build: {
    manifest: true,
    // The opt-in WebGL chunk is ~860 kB raw. The bundle checker enforces
    // tighter gzip budgets and keeps it outside every initial route graph.
    chunkSizeWarningLimit: 900,
  },
});
