<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  // Same rule as React's `isInternalHref`.
  function isInternalHref(href: string): boolean {
    // eslint-disable-next-line no-control-regex
    const url = href.replace(/[\t\n\r]/g, "").replace(/^[\u0000- ]+/, "");
    const first = url.charAt(0);
    if (first === "#" || first === "?" || first === ".") return true;
    if (first === "/" || first === "\\") {
      const second = url.charAt(1);
      return second !== "/" && second !== "\\";
    }
    return false;
  }

  interface Props extends Omit<HTMLAnchorAttributes, "children"> {
    href?: string | undefined;
    underlineOnHover?: boolean | undefined;
    children?: Snippet | undefined;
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

  let isExternal = $derived(!isInternalHref(href));
  let resolvedTarget = $derived(isExternal ? (target ?? "_blank") : target);
  let resolvedRel = $derived(isExternal ? (rel ?? "noreferrer noopener") : rel);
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
