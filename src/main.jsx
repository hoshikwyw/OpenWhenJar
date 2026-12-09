import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import PageError from "./components/ui/PageError";
import { registerOffline } from "./lib/offline";
import { applyTimeOfDay } from "./lib/timeOfDay";

// Handwriting fonts, served with the app rather than from Google Fonts: one
// fewer server to reach before text can render in them (on a slow phone the
// page showed fallback fonts for over two seconds), cached and offline-ready
// with the app, and no visitor requests to a third party. Only the weights in
// use; each file's unicode-range means only the needed alphabets download.
import "@fontsource/pacifico/400.css"; // font-logo: the greeting
// Kalam's Latin letters only. Its Devanagari (Hindi) part also claims the
// invisible joiner inside emoji such as 😮‍💨, so a letter with one made the
// browser download 107kB of letters the page never shows; its
// Latin-extended part, imported alone, was fetched on every visit. The app's
// Kalam text is Burmese (from Padauk) and plain Latin.
import "@fontsource/kalam/latin-400.css"; // font-body
import "@fontsource/kalam/latin-700.css";
import "@fontsource/dancing-script/400.css"; // font-heading
import "@fontsource/dancing-script/600.css";
import "@fontsource/indie-flower/400.css"; // font-note: the letter
import "./styles/myanmar-font.css"; // Padauk, for the Burmese text
import "./styles/index.css";

// Before the first render, so the page never paints in the wrong light.
applyTimeOfDay();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* If something breaks, a way back rather than a blank page */}
    <ErrorBoundary fallback={<PageError />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

registerOffline();
