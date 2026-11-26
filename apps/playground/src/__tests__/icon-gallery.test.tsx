import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ManaProvider } from "@mana/react";
import { IconGallery } from "../IconGallery";

describe("IconGallery", () => {
  it("renders every icon tile and filters by search", () => {
    const { container } = render(<ManaProvider theme="dark"><IconGallery /></ManaProvider>);
    expect(container.querySelectorAll(".pg-icon-tile").length).toBeGreaterThan(600);
    fireEvent.change(screen.getByLabelText("Search icons"), { target: { value: "trash" } });
    const tiles = container.querySelectorAll(".pg-icon-tile");
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.length).toBeLessThan(10);
  });
});
