import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Starts the Burmese font downloading with the page itself. Nearly all the
 * text is Burmese, but the browser only finds the font once the app has
 * run, so on a slow line the first screen showed the phone's own Myanmar
 * font for half a second and then swapped. Build only: the dev server
 * serves the font from node_modules.
 */
function preloadMyanmarFont() {
  return {
    name: "preload-myanmar-font",
    apply: "build",
    transformIndexHtml(html, { bundle }) {
      return Object.keys(bundle ?? {})
        // Regular only. Bold is just the jar's label, and loading it early
        // too took enough of a slow line to delay the first screen.
        .filter((file) => /padauk-myanmar-400-normal.*\.woff2$/.test(file))
        .map((file) => ({
          tag: "link",
          // crossorigin: fonts are always fetched that way, and a preload
          // without it would be downloaded a second time
          attrs: { rel: "preload", as: "font", type: "font/woff2", href: `./${file}`, crossorigin: "" },
          injectTo: "head",
        }));
    },
  };
}

export default defineConfig({
  // Relative links, so the same build works at a domain's root or in a
  // folder — a GitHub Pages project site lives at /repo-name/.
  base: "./",
  plugins: [react(), tailwindcss(), preloadMyanmarFont()],
  resolve: {
    // `@/hooks/useSound` instead of `../../hooks/useSound`.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
