<script lang="ts">
  /** Port of React `FocusLock`: traps focus inside its children until unmounted. */
  import type { Snippet } from "svelte";
  import { focusLock } from "../actions.js";

  let { disableReturn = false, children }: { disableReturn?: boolean | undefined; children?: Snippet | undefined } = $props();
</script>

<div use:focusLock={{ enabled: true, restoreFocus: !disableReturn }} style="display: contents;">{@render children?.()}</div>
