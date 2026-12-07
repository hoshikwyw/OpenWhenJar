import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Relative links, so the same build works at a domain's root or in a
  // folder — a GitHub Pages project site lives at /repo-name/.
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    // `@/hooks/useSound` instead of `../../hooks/useSound`.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
