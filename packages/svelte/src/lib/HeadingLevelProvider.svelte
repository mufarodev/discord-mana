<script lang="ts">
  import type { Snippet } from "svelte";
  import { getHeadingLevel, setHeadingLevelContext } from "./context.js";

  interface Props {
    forceLevel?: number | undefined;
    children?: Snippet | undefined;
  }

  let { forceLevel, children }: Props = $props();

  const parentLevel = getHeadingLevel();
  let level = $derived(forceLevel ?? Math.min(6, parentLevel + 1));

  setHeadingLevelContext({
    getLevel: () => level,
  });
</script>

{@render children?.()}
