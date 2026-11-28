<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { getMarkdownScope } from "./context.js";

  let { id, children }: { id: number; children?: Snippet | undefined } = $props();

  const scope = getMarkdownScope();
  let local = $state(false);
  let hovered = $state(false);
  const visible = $derived(scope ? scope.revealed.has(id) : local);

  function reveal(e: Event) {
    if (visible) return;
    e.preventDefault();
    e.stopPropagation();
    if (scope) scope.reveal(id);
    else local = true;
  }
</script>

<span
  role={visible ? undefined : "button"}
  tabindex={visible ? undefined : 0}
  aria-label={visible ? undefined : "Spoiler"}
  aria-expanded={visible}
  onclick={visible ? undefined : reveal}
  onkeydown={visible ? undefined : (e) => (e.key === "Enter" || e.key === " ") && reveal(e)}
  onmouseenter={() => (hovered = true)}
  onmouseleave={() => (hovered = false)}
  class={cx("spoilerContent_0_7_Rr", "spoilerContainer_0_7_Rr", "inline_0_7_Rr", !visible && "hidden_0_7_Rr hiddenSpoiler_0_7_Rr", !visible && hovered && "hovered_0_7_Rr")}
><span class="obscuredTextContent_0_7_Rr"><span aria-hidden={!visible} inert={!visible} class="obscuredTextContentInner_0_7_Rr">{@render children?.()}</span></span></span>
