import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Anchor, Button, Menu, MenuCheckboxItem, MenuItem, NumberBadge, Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, isInternalHref, getBadgeCountString } from "../index";

describe("official @discord/mana ports", () => {
  it("isInternalHref treats protocol-relative and scheme urls as external", () => {
    for (const h of ["//x.com", "/\\x.com", "\t//x.com", "https://x.com", "mailto:a@b", ""]) expect(isInternalHref(h)).toBe(false);
    for (const h of ["/a", "#a", "?q", "./a"]) expect(isInternalHref(h)).toBe(true);
  });
  it("Anchor adds noopener + _blank only for external", () => {
    render(<><Anchor href="https://x.com">ext</Anchor><Anchor href="/a">int</Anchor></>);
    expect(screen.getByText("ext")).toHaveAttribute("rel", "noreferrer noopener");
    expect(screen.getByText("int")).not.toHaveAttribute("target");
  });
  it("NumberBadge clamps counts", () => {
    expect(getBadgeCountString(12345)).toBe("9k+");
    render(<NumberBadge count={7} />);
    expect(screen.getByText("7")).toHaveAttribute("data-shape", "round");
  });
  it("Spinner renders three dots for pulsingEllipsis; Button loading uses it", () => {
    const { container } = render(<Spinner type="pulsingEllipsis" />);
    expect(container.querySelectorAll(".mana-spinner-item")).toHaveLength(3);
    const { container: c2 } = render(<Button text="Save" loading />);
    expect(c2.querySelector('.mana-spinner[data-type="pulsingEllipsis"]')).not.toBeNull();
  });
  it("Table sorts via onSortChange and sets aria-sort", () => {
    let d: any = null;
    render(
      <Table sortDescriptor={{ column: "n", direction: "ascending" }} onSortChange={(x) => (d = x)}>
        <TableHeader><TableRow><TableColumn sortKey="n">Name</TableColumn></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody>
      </Table>,
    );
    expect(screen.getByRole("columnheader")).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(screen.getByRole("button"));
    expect(d).toEqual({ column: "n", direction: "descending" });
  });
  it("Menu opens, runs action, closes; checkbox item keeps it open", async () => {
    let acted = 0, checked = false;
    const Ui = () => {
      const [c, setC] = React.useState(false);
      checked = c;
      return (
        <Menu trigger={<button>more</button>} aria-label="m">
          <MenuItem label="Edit" onAction={() => acted++} />
          <MenuCheckboxItem label="Mute" checked={c} onCheckedChange={setC} />
        </Menu>
      );
    };
    render(<Ui />);
    fireEvent.click(screen.getByText("more"));
    fireEvent.click(await screen.findByRole("menuitemcheckbox", { hidden: true }));
    expect(checked).toBe(true);
    expect(screen.getByRole("menu", { hidden: true })).toBeInTheDocument();
    fireEvent.click(screen.getByText("Edit"));
    expect(acted).toBe(1);
    expect(screen.queryByRole("menu", { hidden: true })).toBeNull();
  });
});

import * as All from "../index";
describe("generated Canary icons", () => {
  it("exports 600+ icons that all render an svg with paths", () => {
    const names = (All as any).ALL_ICON_NAMES as string[];
    expect(names.length).toBeGreaterThan(600);
    for (const n of names) {
      const Icon = (All as any)[n];
      const { container, unmount } = render(<Icon />);
      expect(container.querySelector("svg path, svg circle, svg rect"), n).not.toBeNull();
      unmount();
    }
  });
});
