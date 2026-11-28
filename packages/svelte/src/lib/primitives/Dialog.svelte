<script lang="ts">
  /** Port of React `Dialog`: a (modal) dialog element with focus lock and heading level reset. */
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { focusLock } from "../actions.js";
  import HeadingLevelProvider from "../HeadingLevelProvider.svelte";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "children"> {
    modal?: boolean | undefined;
    role?: "dialog" | "alertdialog" | undefined;
    children?: Snippet | undefined;
  }

  let { modal = true, role = "dialog", children, ...rest }: Props = $props();
</script>

<div
  use:focusLock={{ enabled: modal }}
  data-dialog={modal ? "modal" : "non-modal"}
  {role}
  aria-modal={modal ? true : undefined}
  tabindex={modal ? -1 : undefined}
  {...rest}
>
  <HeadingLevelProvider forceLevel={1}>{@render children?.()}</HeadingLevelProvider>
</div>
