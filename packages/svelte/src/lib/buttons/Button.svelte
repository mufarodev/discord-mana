<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
  import { getContext } from "svelte";
  import { cx } from "@mana/core";
  import Spinner from "../extras/Spinner.svelte";
  import ExpressiveGlow from "./ExpressiveGlow.svelte";
  import { BUTTON_GROUP_CONTEXT, type ButtonGroupContextValue } from "./buttonGroupContext.js";
  import { variantToSlug, type TextVariant } from "@mana/tokens";
  import type { ManaIconProps } from "../icons/makeIcon.js";

  // Same as React: only `xs` uses body-xs, every other size is body-sm/medium.
  const BUTTON_TEXT_VARIANT: Record<string, TextVariant> = {
    xs: "body-xs/medium",
    sm: "body-sm/medium",
    md: "body-sm/medium",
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
    size: sizeProp,
    text,
    type = "button",
    href,
    target,
    rel,
    download,
    disabled = false,
    loading = false,
    fullWidth: fullWidthProp,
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

  const groupCtx = getContext<ButtonGroupContextValue | undefined>(BUTTON_GROUP_CONTEXT);
  const size = $derived(sizeProp ?? groupCtx?.size ?? "md");
  const fullWidth = $derived(fullWidthProp ?? groupCtx?.fullWidth ?? false);
  let buttonEl = $state<HTMLButtonElement | null>(null);
  const expressive = $derived(variant === "expressive");
  let tv = $derived<TextVariant>(BUTTON_TEXT_VARIANT[size] ?? "body-md/medium");
  let hasText = $derived(
    variant !== "icon-only" && variant !== "input-accessory" && Boolean(text || children),
  );
  let iconSize = $derived<"xxs" | "xs">(size === "xs" ? "xxs" : "xs");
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
  {#if expressive}<ExpressiveGlow disabled={isDisabled} {buttonEl} />{/if}
  <span class="mana-button-children-wrapper">
    <span class="mana-button-children">
      {#if Icon && iconPosition === "start"}
        <span aria-hidden="true"><Icon size={iconSize} color="currentColor" /></span>
      {/if}
      {#if children}
        <span class={`mana-text-${variantToSlug(tv)}`} data-text-variant={tv}>
          {@render children()}
        </span>
      {:else if text != null}
        <span class={`mana-text-${variantToSlug(tv)}`} data-text-variant={tv}>{text}</span>
      {/if}
      {#if Icon && iconPosition === "end"}
        <span aria-hidden="true"><Icon size={iconSize} color="currentColor" /></span>
      {/if}
    </span>
    {#if loading}
      <span class="mana-button-spinner-wrapper" aria-hidden="true">
        <Spinner type="pulsingEllipsis" aria-hidden="true" />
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
  {#if expressive}
    <div class="mana-button-expressive-wrapper" data-full-width={fullWidth && hasText ? "true" : undefined}>
      {@render buttonEl_()}
    </div>
  {:else}
    {@render buttonEl_()}
  {/if}
{/if}

{#snippet buttonEl_()}
  <button
    bind:this={buttonEl}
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
{/snippet}
