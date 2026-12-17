import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Playroom } from "../src/games/playroom";
import "../src/styles.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Playroom />
    </StrictMode>,
  );
}
