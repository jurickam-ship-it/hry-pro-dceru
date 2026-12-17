import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Statický build pro GitHub Pages: https://jurickam-ship-it.github.io/hry-pro-dceru/ */
export default defineConfig({
  base: "/hry-pro-dceru/",
  root: "pages",
  publicDir: false,
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../dist-pages",
    emptyOutDir: true,
  },
});
