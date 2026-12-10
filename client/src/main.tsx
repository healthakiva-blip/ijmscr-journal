import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Old links used hash routing (/#/about). Move them to real paths.
if (window.location.hash.startsWith("#/")) {
  const path = window.location.hash.slice(1).replace(/^\/article\//, "/articles/");
  window.history.replaceState(null, "", path);
}

createRoot(document.getElementById("root")!).render(<App />);
