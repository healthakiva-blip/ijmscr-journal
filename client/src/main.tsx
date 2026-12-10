import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Old links used hash routing (/#/about). Move them to real paths before rendering.
if (window.location.hash.startsWith("#/")) {
  const path = window.location.hash.slice(1).replace(/^\/article\//, "/articles/");
  window.history.replaceState(null, "", path);
}

const root = document.getElementById("root")!;
// Pages are pre-rendered at build time: hydrate them. The dev server serves an empty shell: render.
if (root.firstElementChild && import.meta.env.VITE_PREVIEW !== "1") hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
