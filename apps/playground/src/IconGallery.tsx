import React, { useMemo, useRef, useState } from "react";
import * as Mana from "@mana/react";
import { SearchBar, showToast, Text } from "@mana/react";

const NAMES = (Mana as unknown as { ALL_ICON_NAMES: readonly string[] }).ALL_ICON_NAMES;
const ICONS = Mana as unknown as Record<string, React.ComponentType<{ size?: string; color?: string }>>;

/** Searchable grid of every Mana icon extracted from Canary. Click = copy name, shift-click = copy SVG. */
export function IconGallery({ size = "md", color = "text-default" }: { size?: string; color?: string }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/icon$/, "");
    return q ? NAMES.filter((n) => n.toLowerCase().includes(q)) : NAMES;
  }, [query]);

  const copy = (text: string, what: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast({ text: `Copied ${what}`, variant: "success" });
  };

  return (
    <div className="pg-icons">
      <div className="pg-icons-bar">
        <SearchBar
          value={query}
          onQueryChange={setQuery}
          onClear={() => setQuery("")}
          placeholder={`Search ${NAMES.length} icons…`}
          aria-label="Search icons"
        />
        <Text variant="body-sm/medium" color="text-muted">
          {shown.length} / {NAMES.length}
        </Text>
      </div>
      <Text variant="body-xs/normal" color="text-muted">
        Click to copy the component name · Shift-click to copy the SVG
      </Text>
      {shown.length === 0 ? (
        <Text variant="body-md/normal" color="text-muted">No icons match “{query}”.</Text>
      ) : (
        <div className="pg-icons-grid" ref={grid}>
          {shown.map((name) => {
            const Icon = ICONS[name];
            return (
              <button
                key={name}
                type="button"
                className="pg-icon-tile"
                data-selected={selected === name ? "true" : undefined}
                title={name}
                onClick={(e) => {
                  setSelected(name);
                  if (e.shiftKey) copy(e.currentTarget.querySelector("svg")!.outerHTML, `${name} SVG`);
                  else copy(name, name);
                }}
              >
                <Icon size={size} color={color} />
                <span className="pg-icon-name">{name.replace(/Icon$/, "")}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
