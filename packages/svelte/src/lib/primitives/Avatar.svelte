<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | number;
  export type AvatarStatus = "online" | "idle" | "dnd" | "offline";

  const SIZE_PX: Record<Exclude<AvatarSize, number>, number> = {
    xs: 20,
    sm: 24,
    md: 32,
    lg: 40,
    xl: 64,
  };

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onclick" | "oncontextmenu"> {
    src?: string | null | undefined;
    alt?: string | undefined;
    name?: string | undefined;
    size?: AvatarSize | undefined;
    shape?: "circle" | "guild" | undefined;
    status?: AvatarStatus | undefined;
    color?: string | undefined;
    cutoutColor?: string | undefined;
    href?: string | undefined;
    target?: HTMLAnchorAttributes["target"] | undefined;
    rel?: HTMLAnchorAttributes["rel"] | undefined;
    onclick?: (((e: MouseEvent) => void) ) | undefined;
    oncontextmenu?: (((e: MouseEvent) => void) ) | undefined;
    badge?: Snippet | undefined;
  }

  let {
    src,
    alt,
    name = "",
    size = "md",
    shape = "circle",
    status,
    color,
    cutoutColor,
    href,
    target,
    rel,
    class: className = "",
    onclick,
    oncontextmenu,
    badge,
    ...rest
  }: Props = $props();

  let px = $derived(typeof size === "number" ? size : SIZE_PX[size] ?? 32);
  let label = $derived(alt ?? (name || undefined));
  let initials = $derived(
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?",
  );
  let interactive = $derived(Boolean(href || onclick || oncontextmenu));
  let componentTag = $derived(shape === "guild" ? "guild-icon" : "avatar");
</script>

{#snippet content()}
  {#if src}
    <img class="mana-avatar-img" {src} alt={label ?? ""} />
  {:else}
    <span class="mana-avatar-initials" aria-hidden="true">{initials}</span>
  {/if}
  {#if status}
    <span class="mana-avatar-status" data-status={status} aria-label={status}></span>
  {/if}
  {#if badge}
    {@render badge()}
  {/if}
{/snippet}

{#if href}
  <a
    {href}
    {target}
    {rel}
    data-mana-component={componentTag}
    data-shape={shape}
    data-interactive="true"
    aria-label={label}
    class={cx(className)}
    style:--mana-avatar-size="{px}px"
    style:--mana-avatar-cutout={cutoutColor}
    style:background={src ? undefined : color}
    style:color={!src && color ? "#fff" : undefined}
    {onclick}
    {oncontextmenu}
    {...(rest as unknown as HTMLAnchorAttributes)}
  >
    {@render content()}
  </a>
{:else if onclick || oncontextmenu}
  <button
    type="button"
    data-mana-component={componentTag}
    data-shape={shape}
    data-interactive="true"
    aria-label={label}
    class={cx(className)}
    style:--mana-avatar-size="{px}px"
    style:--mana-avatar-cutout={cutoutColor}
    style:background={src ? undefined : color}
    style:color={!src && color ? "#fff" : undefined}
    {onclick}
    {oncontextmenu}
    {...(rest as unknown as HTMLAttributes<HTMLButtonElement>)}
  >
    {@render content()}
  </button>
{:else}
  <span
    data-mana-component={componentTag}
    data-shape={shape}
    data-interactive={interactive ? "true" : undefined}
    role={label ? "img" : undefined}
    aria-label={label}
    class={cx(className)}
    style:--mana-avatar-size="{px}px"
    style:--mana-avatar-cutout={cutoutColor}
    style:background={src ? undefined : color}
    style:color={!src && color ? "#fff" : undefined}
    {...rest}
  >
    {@render content()}
  </span>
{/if}
