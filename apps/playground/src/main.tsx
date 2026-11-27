import React from "react";
import { createRoot } from "react-dom/client";
import "@mana/tokens/css";
import "@mana/styles";
import "@mana/blocks/css";
import "./fonts.css";
import { registerManaElements } from "@mana/elements";
import { App } from "./App";

registerManaElements();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
