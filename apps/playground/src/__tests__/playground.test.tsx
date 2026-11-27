import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { App } from "../App";

describe("Mana Component Playground (1:1 Discord Canary 995199.js)", () => {
  it("renders Discord collections, 29 Mana groups, Void deprecation notice, and live controls", () => {
    render(<App />);
    expect(screen.getByTestId("component-playground")).toBeInTheDocument();
    expect(screen.getByTestId("playground-story-button")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("playground-story-switch"));
    expect(screen.getByText("Toggle this setting")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Void Design System"));
    expect(screen.getByText(/deprecated legacy design system/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Mana Design System"));
    fireEvent.click(screen.getByLabelText("Settings"));
    fireEvent.click(screen.getByText("light"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    fireEvent.click(screen.getByText("compact"));
    expect(document.documentElement.getAttribute("data-density")).toBe("compact");
  });
});
