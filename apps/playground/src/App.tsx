import React, { useEffect, useMemo, useState } from "react";
import { type ManaDensity, type ManaTheme } from "@mana/tokens";
import {
  Button,
  ButtonGroup,
  Checkbox,
  ChevronSmallRightIcon,
  CopyIcon,
  FloatingLayer,
  IconButton,
  ManaProvider,
  SearchBar,
  Select,
  SettingsIcon,
  showToast,
  Slider,
  Stack,
  Switch,
  Text,
  TextInput,
  ToastContainer,
  Tooltip,
} from "@mana/react";
import { PLAYGROUND_COLLECTIONS, type ControlDef, type PlaygroundStory } from "./stories";
import "./playground.css";

type ControlsLayout = "right" | "bottom" | "hidden";

function buildDefaultProps(story: PlaygroundStory | null): Record<string, any> {
  if (!story?.controls) return {};
  const out: Record<string, any> = {};
  for (const [k, def] of Object.entries(story.controls)) {
    out[k] = def.defaultValue;
  }
  return out;
}

function ControlsPanel({
  controls,
  props,
  onChange,
}: {
  controls: Record<string, ControlDef>;
  props: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}) {
  const entries = Object.entries(controls);
  if (entries.length === 0) return null;

  const setProp = (key: string, val: any) => {
    onChange({ ...props, [key]: val });
  };

  return (
    <div className="pg-controls-section">
      <Stack gap={16}>
        {entries.map(([key, def]) => {
          const val = props[key] ?? def.defaultValue;
          return (
            <React.Fragment key={key}>
              {def.type === "select" && (
                <Select
                  label={def.label}
                  value={String(val)}
                  onSelectionChange={(v) => setProp(key, Array.isArray(v) ? v[0] : v)}
                  options={def.options.map((o) => ({ id: o.value, value: o.value, label: o.label }))}
                  selectionMode="single"
                  fullWidth
                />
              )}
              {def.type === "boolean" && (
                <Checkbox label={def.label} checked={Boolean(val)} onChange={(c) => setProp(key, c)} />
              )}
              {def.type === "text" && (
                <TextInput label={def.label} value={String(val ?? "")} onChange={(v) => setProp(key, v)} />
              )}
              {def.type === "number" && (
                <TextInput
                  type="number"
                  label={def.label}
                  value={String(val ?? "")}
                  min={def.minValue}
                  max={def.maxValue}
                  onChange={(v) => {
                    const parsed = Number(v);
                    if (v === "") setProp(key, 0);
                    else if (!Number.isNaN(parsed)) setProp(key, parsed);
                  }}
                />
              )}
              {def.type === "slider" && (
                <Slider
                  label={def.label}
                  value={Number(val)}
                  min={def.minValue}
                  max={def.maxValue}
                  marks={def.markers}
                  onChange={(v) => setProp(key, v)}
                />
              )}
              {def.type === "color" && (
                <div className="pg-color-control">
                  <Text variant="body-md/medium" color="text-strong" tag="label">
                    {def.label}
                  </Text>
                  <div className="pg-color-control-row">
                    <input
                      type="color"
                      className="pg-color-swatch"
                      value={/^#[0-9a-f]{6}$/i.test(String(val ?? "")) ? String(val) : "#000000"}
                      onChange={(e) => setProp(key, e.target.value)}
                    />
                    <TextInput value={String(val ?? "")} onChange={(v) => setProp(key, v)} />
                  </div>
                </div>
              )}
              {def.hint && (
                <Text variant="body-xs/normal" color="text-muted">
                  {def.hint}
                </Text>
              )}
            </React.Fragment>
          );
        })}
      </Stack>
    </div>
  );
}

function getAcronym(name: string): string {
  return name
    .replace(/'s /g, " ")
    .replace(/\w+/g, (w) => w[0])
    .replace(/\s/g, "")
    .slice(0, 3);
}

export function App() {
  const [theme, setTheme] = useState<ManaTheme>("darker");
  const [density, setDensity] = useState<ManaDensity>("default");
  const [highContrast, setHighContrast] = useState(false);
  const [badgeRefresh, setBadgeRefresh] = useState(false);
  const [controlsLayout, setControlsLayout] = useState<ControlsLayout>("right");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [selectedCollectionId, setSelectedCollectionId] = useState<string>("mana");
  const [selectedStoryId, setSelectedStoryId] = useState<string>("button");
  const [searchQuery, setSearchQuery] = useState("");

  const collection = useMemo(
    () => PLAYGROUND_COLLECTIONS.find((c) => c.id === selectedCollectionId) ?? PLAYGROUND_COLLECTIONS[0],
    [selectedCollectionId],
  );

  const story = useMemo(() => {
    for (const g of collection.groups) {
      const found = g.stories.find((s) => s.id === selectedStoryId);
      if (found) return found;
    }
    return collection.groups[0]?.stories[0] ?? null;
  }, [collection, selectedStoryId]);

  const [propsStoryId, setPropsStoryId] = useState<string | null>(story?.id ?? null);
  const [storyProps, setStoryProps] = useState<Record<string, any>>(() => buildDefaultProps(story));

  if ((story?.id ?? null) !== propsStoryId) {
    setPropsStoryId(story?.id ?? null);
    setStoryProps(buildDefaultProps(story));
  }

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return collection.groups;
    return collection.groups
      .map((g) => ({
        ...g,
        stories: g.stories.filter(
          (s) => s.name.toLowerCase().includes(q) || g.title.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.stories.length > 0);
  }, [collection, searchQuery]);

  const handleCopyLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("collection", collection.id);
    if (story) url.searchParams.set("story", story.id);
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    showToast({ text: "Copied playground link", variant: "success" });
  };

  const StoryComponent = story?.component;
  const showControls = controlsLayout !== "hidden" && story?.controls != null;

  return (
    <ManaProvider
      theme={theme}
      density={density}
      highContrast={highContrast}
      applyToDocument
      className={badgeRefresh ? "mana-badge-refresh" : undefined}
    >
      <ToastContainer />
      <div className="pg-root" data-testid="component-playground">
        <nav className="pg-rail" aria-label="Design System Collections">
          {PLAYGROUND_COLLECTIONS.map((col) => {
            const isSelected = col.id === collection.id;
            return (
              <div key={col.id} className="pg-rail-item-wrap" data-selected={isSelected ? "true" : undefined}>
                <Tooltip text={`${col.name} Design System`} position="right">
                  <button
                    type="button"
                    className="pg-rail-btn"
                    aria-label={`${col.name} Design System`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedCollectionId(col.id);
                      const first = col.groups[0]?.stories[0];
                      if (first) setSelectedStoryId(first.id);
                    }}
                  >
                    {getAcronym(col.name)}
                  </button>
                </Tooltip>
              </div>
            );
          })}
        </nav>

        <div className="pg-shell">
          <header className="pg-header">
            <Text tag="span" variant="heading-sm/semibold" color="text-strong">
              {collection.name}
            </Text>
            {story && (
              <>
                <span className="pg-header-caret" aria-hidden="true">
                  <ChevronSmallRightIcon size="xs" />
                </span>
                <Text tag="span" variant="heading-sm/semibold" color="text-strong">
                  {story.name}
                </Text>
                <Tooltip text="Copy Link" position="bottom">
                  <IconButton aria-label="Copy Link" size="xs" icon={<CopyIcon size="xs" />} onClick={handleCopyLink} />
                </Tooltip>
              </>
            )}

            <div className="pg-header-right">
              <FloatingLayer
                open={settingsOpen}
                onOpenChange={setSettingsOpen}
                placement="bottom-end"
                renderLayer={() => (
                  <div className="pg-settings-menu" role="dialog" aria-label="Playground Settings">
                    <Stack gap={12}>
                      <Text variant="footnote/semibold" color="text-muted" className="pg-settings-section-title">
                        Theme
                      </Text>
                      <ButtonGroup size="xs" wrap>
                        {(["dark", "light", "darker", "midnight"] as ManaTheme[]).map((t) => (
                          <Button
                            key={t}
                            text={t}
                            variant={theme === t ? "primary" : "secondary"}
                            onClick={() => setTheme(t)}
                          />
                        ))}
                      </ButtonGroup>

                      <Text variant="footnote/semibold" color="text-muted" className="pg-settings-section-title">
                        Density
                      </Text>
                      <ButtonGroup size="xs" wrap>
                        {(["compact", "default", "cozy"] as ManaDensity[]).map((d) => (
                          <Button
                            key={d}
                            text={d}
                            variant={density === d ? "primary" : "secondary"}
                            onClick={() => setDensity(d)}
                          />
                        ))}
                      </ButtonGroup>

                      <Text variant="footnote/semibold" color="text-muted" className="pg-settings-section-title">
                        Controls Layout
                      </Text>
                      <ButtonGroup size="xs" wrap>
                        {(["right", "bottom", "hidden"] as ControlsLayout[]).map((l) => (
                          <Button
                            key={l}
                            text={l}
                            variant={controlsLayout === l ? "primary" : "secondary"}
                            onClick={() => setControlsLayout(l)}
                          />
                        ))}
                      </ButtonGroup>

                      <Switch label="High Contrast" checked={highContrast} onChange={setHighContrast} />
                      <Switch label="mana-badge-refresh" checked={badgeRefresh} onChange={setBadgeRefresh} />
                    </Stack>
                  </div>
                )}
              >
                {({ ref }) => (
                  <span ref={ref} style={{ display: "inline-flex" }}>
                    <IconButton
                      aria-label="Settings"
                      size="sm"
                      icon={<SettingsIcon size="xs" />}
                      onClick={() => setSettingsOpen((o) => !o)}
                    />
                  </span>
                )}
              </FloatingLayer>
            </div>
          </header>

          {collection.deprecationNotice && (
            <div className="pg-deprecation-notice" role="status">
              <Text variant="body-sm/medium" color="currentColor">
                {collection.deprecationNotice}
              </Text>
            </div>
          )}

          <div className="pg-page">
            <aside className="pg-sidebar" aria-label="Stories">
              <div style={{ marginBottom: "var(--space-12)" }}>
                <SearchBar
                  size="sm"
                  value={searchQuery}
                  onQueryChange={setSearchQuery}
                  onClear={() => setSearchQuery("")}
                  placeholder="Search stories…"
                  aria-label="Search stories"
                />
              </div>

              {filteredGroups.length === 0 ? (
                <Text variant="body-sm/normal" color="text-muted">
                  No results
                </Text>
              ) : (
                filteredGroups.map((group, gi) => (
                  <React.Fragment key={group.title}>
                    <Text variant="footnote/semibold" color="text-muted" className="pg-nav-group-header">
                      {group.title}
                    </Text>
                    {group.stories.map((st) => {
                      const active = st.id === story?.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          className="pg-nav-item"
                          data-selected={active ? "true" : undefined}
                          data-testid={`playground-story-${st.id}`}
                          onClick={() => setSelectedStoryId(st.id)}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                    {gi < filteredGroups.length - 1 && <div className="pg-nav-separator" />}
                  </React.Fragment>
                ))
              )}
            </aside>

            <main className={`pg-main ${controlsLayout === "bottom" ? "pg-main--bottom" : "pg-main--right"}`}>
              <div className="pg-canvas">
                <div className="pg-story-content">
                  {StoryComponent && <StoryComponent key={story.id} {...storyProps} />}
                </div>
              </div>

              {showControls && story?.controls && (
                <aside
                  className={`pg-controls ${controlsLayout === "bottom" ? "pg-controls--bottom" : "pg-controls--right"}`}
                  aria-label="Story Controls"
                >
                  <ControlsPanel controls={story.controls} props={storyProps} onChange={setStoryProps} />
                </aside>
              )}
            </main>
          </div>
        </div>
      </div>
    </ManaProvider>
  );
}
