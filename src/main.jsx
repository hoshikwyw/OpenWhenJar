import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { applyTimeOfDay } from "./lib/timeOfDay";
import "./styles/index.css";

// Before the first render, so the page never paints in the wrong light.
applyTimeOfDay();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
