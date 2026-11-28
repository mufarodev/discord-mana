<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { variantToSlug, type TextVariant } from "@mana/tokens";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  const BUTTON_TEXT_VARIANT: Record<string, TextVariant> = {
    xs: "body-xs/medium",
    sm: "body-sm/medium",
    md: "body-md/medium",
  };

  export type ButtonVariant =
    | "primary"
    | "secondary"
    | "critical-primary"
    | "critical-secondary"
    | "active"
    | "overlay-primary"
    | "overlay-secondary"
    | "icon-only"
    | "input-accessory"
    | "expressive";

  interface Props extends Omit<HTMLButtonAttributes, "type" | "onclick" | "children"> {
    variant?: ButtonVariant | undefined;
    size?: "xs" | "sm" | "md" | undefined;
    text?: string | undefined;
    type?: HTMLButtonAttributes["type"] | undefined;
    href?: string | undefined;
    target?: HTMLAnchorAttributes["target"] | undefined;
    rel?: HTMLAnchorAttributes["rel"] | undefined;
    download?: HTMLAnchorAttributes["download"] | undefined;
    loading?: boolean | undefined;
    fullWidth?: boolean | undefined;
    rounded?: boolean | undefined;
    minWidth?: number | string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    iconPosition?: "start" | "end" | undefined;
    onclick?: (((e: MouseEvent) => void) ) | undefined;
    children?: Snippet | undefined;
  }

  let {
    variant = "primary",
    size = "md",
    text,
    type = "button",
    href,
    target,
    rel,
    download,
    disabled = false,
    loading = false,
    fullWidth = false,
    rounded = false,
    minWidth,
    icon: Icon,
    iconPosition = "start",
    class: className = "",
    style = "",
    onclick,
    children,
    ...rest
  }: Props = $props();

  let tv = $derived<TextVariant>(BUTTON_TEXT_VARIANT[size] ?? "body-md/medium");
  let hasText = $derived(
    variant !== "icon-only" && variant !== "input-accessory" && Boolean(text || children),
  );
  let iconSize = $derived<"xs" | "sm">(size === "xs" ? "xs" : "sm");
  let isDisabled = $derived(Boolean(disabled || loading));
  let inlineStyle = $derived(
    [
      minWidth != null
        ? `--__button-min-width: ${typeof minWidth === "number" ? `${minWidth}px` : minWidth}`
        : "",
      typeof style === "string" ? style : "",
    ]
      .filter(Boolean)
      .join("; "),
  );
</script>

{#snippet inner()}
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if Icon && iconPosition === "start"}
        <Icon size={iconSize} />
      {/if}
      {#if children}
        <span class={`mana-text-${variantToSlug(tv)}`} data-text-variant={tv}>
          {@render children()}
        </span>
      {:else if text != null}
        <span class={`mana-text-${variantToSlug(tv)}`} data-text-variant={tv}>{text}</span>
      {/if}
      {#if Icon && iconPosition === "end"}
        <Icon size={iconSize} />
      {/if}
    </span>
    {#if loading}
      <span class="mana-button-spinner-wrapper">
        <span class="mana-spinner" data-type="pulsingEllipsis" aria-hidden="true">
          <span class="mana-spinner-inner">
            <span class="mana-spinner-item"></span>
            <span class="mana-spinner-item"></span>
            <span class="mana-spinner-item"></span>
          </span>
        </span>
      </span>
    {/if}
  </span>
{/snippet}

{#if href && !isDisabled}
  <a
    {href}
    {target}
    {rel}
    {download}
    data-mana-component="button"
    data-variant={variant}
    data-size={size}
    data-has-text={hasText ? "true" : undefined}
    data-full-width={fullWidth ? "true" : undefined}
    data-rounded={rounded ? "true" : undefined}
    class={cx(className)}
    style={inlineStyle || undefined}
    {onclick}
    {...(rest as unknown as HTMLAnchorAttributes)}
  >
    {@render inner()}
  </a>
{:else}
  <button
    {type}
    disabled={isDisabled}
    data-mana-component="button"
    data-variant={variant}
    data-size={size}
    data-has-text={hasText ? "true" : undefined}
    data-full-width={fullWidth ? "true" : undefined}
    data-rounded={rounded ? "true" : undefined}
    aria-busy={loading ? "true" : undefined}
    class={cx(className)}
    style={inlineStyle || undefined}
    {onclick}
    {...rest}
  >
    {@render inner()}
  </button>
{/if}
