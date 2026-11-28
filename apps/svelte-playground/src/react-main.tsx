import React from "react";
import { createRoot } from "react-dom/client";
import "@mana/tokens/css";
import "@mana/styles";
import "@mana/blocks/css";
import { ManaProvider } from "@mana/react";
import { ReactCases, CASE_NAMES } from "./cases.react";

const name = new URLSearchParams(location.search).get("case") ?? "";
(window as unknown as { __cases: string[] }).__cases = CASE_NAMES;
createRoot(document.getElementById("root")!).render(
  <ManaProvider>
    <div id="case-root" data-case={name} style={{ padding: 24, width: 520 }}>
      <ReactCases name={name} />
    </div>
  </ManaProvider>,
);
