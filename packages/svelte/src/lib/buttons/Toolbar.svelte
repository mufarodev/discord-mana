<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    children?: Snippet | undefined;
  }

  let { class: className = "", children, ...rest }: Props = $props();

  function onKeyDown(e: KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement }) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    const focusables = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex='0']"),
    );
    if (focusables.length === 0) return;
    const idx = focusables.indexOf(document.activeElement as HTMLElement);
    let next = idx;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = focusables.length - 1;
    else next = (idx + (e.key === "ArrowRight" ? 1 : -1) + focusables.length) % focusables.length;
    e.preventDefault();
    focusables[next]?.focus();
  }
</script>

<div
  data-mana-component="toolbar"
  role="toolbar"
  class={cx(className)}
  onkeydown={onKeyDown}
  {...rest}
>
  {@render children?.()}
</div>
