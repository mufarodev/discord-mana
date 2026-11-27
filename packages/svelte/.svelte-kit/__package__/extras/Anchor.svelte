<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  const SAFE_INTERNAL_RE = /^\/(?!\/|\\)/;

  interface Props extends HTMLAnchorAttributes {
    href?: string;
    underlineOnHover?: boolean;
    children?: Snippet;
  }

  let {
    href = "#",
    target,
    rel,
    underlineOnHover = true,
    class: className = "",
    children,
    ...rest
  }: Props = $props();

  let isExternal = $derived(!SAFE_INTERNAL_RE.test(href) && !href.startsWith("#"));
  let resolvedTarget = $derived(target ?? (isExternal ? "_blank" : undefined));
  let resolvedRel = $derived(
    rel ?? (isExternal || resolvedTarget === "_blank" ? "noopener noreferrer" : undefined),
  );
</script>

<a
  {href}
  target={resolvedTarget}
  rel={resolvedRel}
  class={cx("mana-anchor", !underlineOnHover && "mana-anchor-underline", className)}
  {...rest}
>
  {@render children?.()}
</a>
