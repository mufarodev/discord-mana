<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  const PRESETS: Record<string, string> = {
    new: "New",
    beta: "Beta",
    early_access: "Early Access",
    free_trial: "Free Trial",
  };

  interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
    type?: "new" | "beta" | "early_access" | "free_trial" | (string & {}) | undefined;
    variant?: "primary" | "secondary" | "brand" | "expressive" | (string & {}) | undefined;
    customText?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    type = "new",
    variant = "secondary",
    customText,
    class: className = "",
    children,
    ...rest
  }: Props = $props();

  let label = $derived(customText ?? PRESETS[type] ?? type);
</script>

<span
  data-variant={variant}
  data-text-variant="body-xs/semibold"
  class={cx("mana-text-body-xs-semibold mana-badge", `mana-badge--${variant}`, className)}
  {...rest}
>
  {#if children}{@render children()}{:else}{label}{/if}
</span>
