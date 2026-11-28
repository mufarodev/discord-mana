<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLAttributes } from "svelte/elements";
  import Avatar, { type AvatarSize } from "./Avatar.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "onclick" | "oncontextmenu"> {
    src?: string | null | undefined;
    alt?: string | undefined;
    name?: string | undefined;
    size?: AvatarSize | undefined;
    color?: string | undefined;
    cutoutColor?: string | undefined;
    href?: string | undefined;
    target?: HTMLAnchorAttributes["target"] | undefined;
    rel?: HTMLAnchorAttributes["rel"] | undefined;
    onclick?: (((e: MouseEvent) => void) ) | undefined;
    oncontextmenu?: (((e: MouseEvent) => void) ) | undefined;
    badge?: Snippet | undefined;
  }

  let props: Props = $props();
</script>

<Avatar {...props} shape="guild" />
