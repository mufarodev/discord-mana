<script lang="ts">
  import type { Snippet } from "svelte";
  import { setContext } from "svelte";
  import { cx } from "@mana/core";
  import type { SpaceToken } from "@mana/tokens";
  import Stack from "../primitives/Stack.svelte";
  import { BUTTON_GROUP_CONTEXT, type ButtonGroupContextValue } from "./buttonGroupContext.js";

  interface Props {
    size?: "xs" | "sm" | "md" | undefined;
    direction?: "horizontal" | "vertical" | undefined;
    justify?: "start" | "center" | "end" | "space-between" | "space-around" | undefined;
    align?: "start" | "center" | "end" | "stretch" | undefined;
    padding?: SpaceToken | undefined;
    wrap?: boolean | undefined;
    fullWidth?: boolean | undefined;
    fullWidthContainer?: boolean | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    size = "md",
    direction = "horizontal",
    justify = "start",
    align = "center",
    padding = 0,
    wrap = true,
    fullWidth = false,
    fullWidthContainer = false,
    class: className,
    children,
  }: Props = $props();

  setContext<ButtonGroupContextValue>(BUTTON_GROUP_CONTEXT, {
    get size() {
      return size;
    },
    get fullWidth() {
      return fullWidth;
    },
  });

  let forceVertical = $state(false);
  let containerEl = $state<HTMLElement | null>(null);

  // Stack buttons vertically when a label wraps (same heuristic as React).
  $effect(() => {
    const el = containerEl;
    if (!el || direction !== "horizontal" || !wrap) return;
    const check = () => {
      let wrapped = false;
      el.querySelectorAll('[data-mana-component="button"] [data-text-variant]').forEach((node) => {
        if (node.getClientRects && node.getClientRects().length > 1) wrapped = true;
      });
      forceVertical = wrapped;
    };
    const obs = new MutationObserver(check);
    obs.observe(el, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  });
</script>

<Stack
  bind:el={containerEl}
  data-mana-component="button-group"
  data-full-width={fullWidth ? "true" : undefined}
  direction={forceVertical ? "vertical" : direction}
  gap={8}
  {justify}
  {align}
  {padding}
  wrap={fullWidth ? false : wrap}
  fullWidth={fullWidthContainer || fullWidth}
  class={cx("mana-button-group", className)}
>
  {@render children?.()}
</Stack>
