<script lang="ts">
  /** Port of React `Toast` (status / aria-live, enter / exit state, success + critical icons). */
  import type { HTMLAttributes } from "svelte/elements";
  import { cx, type ToastItem, type ToastVariant } from "@mana/core";
  import { CircleCheckIcon, CircleXIcon } from "../icons/generated.js";
  import Text from "../primitives/Text.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
    /** A toast item from the store (React `item`). */
    item?: Pick<ToastItem, "text" | "variant"> | undefined;
    text?: string | undefined;
    variant?: ToastVariant | undefined;
    state?: "enter" | "exit" | undefined;
  }

  let { item, text, variant, state: toastState = "enter", class: className, ...rest }: Props = $props();
  const resolvedText = $derived(item?.text ?? text ?? "");
  const resolvedVariant = $derived(item?.variant ?? variant ?? "default");
</script>

<div
  class={cx("mana-toast", className)}
  data-variant={resolvedVariant}
  data-state={toastState}
  role="status"
  aria-live={resolvedVariant === "critical" ? "assertive" : "polite"}
  {...rest}
>
  <div class="mana-toast-baselayer" aria-hidden="true"></div>
  <div class="mana-toast-content">
    {#if resolvedVariant === "success"}
      <span class="mana-toast-icon" aria-hidden="true"><CircleCheckIcon size="sm" /></span>
    {/if}
    {#if resolvedVariant === "critical"}
      <span class="mana-toast-icon" aria-hidden="true"><CircleXIcon size="sm" /></span>
    {/if}
    <Text tag="span" variant="body-sm/medium" color="currentColor">{resolvedText}</Text>
  </div>
</div>
