<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { MagnifyingGlassIcon, XSmallIcon } from "../icons/generated.js";

  interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "oninput"> {
    value?: string | undefined;
    size?: "sm" | "md" | undefined;
    oninput?: ((value: string) => void ) | undefined;
    onclear?: (() => void ) | undefined;
  }

  let {
    value = $bindable(""),
    size = "sm",
    placeholder = "Search",
    disabled = false,
    "aria-label": ariaLabel,
    class: className = "",
    oninput,
    onclear,
    ...rest
  }: Props = $props();

  let inputEl = $state<HTMLInputElement | null>(null);
  let hasVal = $derived(!disabled && value.length > 0);
</script>

<div
  class={cx("mana-input-field-wrapper", className)}
  data-mana-component="text-input"
  data-size={size}
  data-disabled={disabled ? "true" : undefined}
  data-has-leading="true"
  data-has-trailing={hasVal ? "true" : undefined}
>
  <span class="mana-text-input-icon" aria-hidden="true">
    <MagnifyingGlassIcon size="xs" />
  </span>
  <input
    bind:this={inputEl}
    type="search"
    {placeholder}
    {disabled}
    aria-label={ariaLabel ?? placeholder}
    class="mana-text-input-native"
    bind:value
    oninput={() => oninput?.(value)}
    {...rest}
  />
  {#if hasVal}
    <button
      type="button"
      class="mana-text-input-icon mana-text-input-clear"
      aria-label="Clear search"
      onclick={() => {
        value = "";
        oninput?.("");
        onclear?.();
        inputEl?.focus();
      }}
    >
      <XSmallIcon size="xs" />
    </button>
  {/if}
</div>
