<script module lang="ts">
  export interface AlertModalAction {
    id?: string | undefined;
    text: string;
    variant?: "primary" | "secondary" | "critical-primary" | "critical-secondary" | undefined;
    onpress?: (() => void ) | undefined;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { portal } from "../actions.js";
  import Button from "../buttons/Button.svelte";

  interface Props {
    open?: boolean | undefined;
    title: string;
    body?: string | undefined;
    align?: "center" | "start" | undefined;
    actions?: AlertModalAction[] | undefined;
    actionsDirection?: "column" | "row" | undefined;
    dismissible?: boolean | undefined;
    contained?: boolean | undefined;
    onclose?: (() => void ) | undefined;
    children?: Snippet | undefined;
    class?: string | undefined;
  }

  let {
    open = $bindable(false),
    title,
    body,
    align = "center",
    actions = [{ text: "Okay", variant: "primary" }],
    actionsDirection = "column",
    dismissible = true,
    contained = false,
    onclose,
    children,
    class: className = "",
  }: Props = $props();

  let mounted = $state(false);
  let exiting = $state(false);

  $effect(() => {
    if (open) {
      mounted = true;
      exiting = false;
      return;
    }
    if (!mounted) return;
    exiting = true;
    const t = setTimeout(() => {
      mounted = false;
      exiting = false;
    }, 300);
    return () => clearTimeout(t);
  });

  function close() {
    open = false;
    onclose?.();
  }
</script>

{#snippet alertBody()}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div
    class="mana-sheet-backdrop"
    data-contained={contained ? "true" : undefined}
    data-state={exiting ? "exit" : "enter"}
    style="align-items: center;"
    onclick={(e) => { if (dismissible && !exiting && e.target === e.currentTarget) close(); }}
  >
    <div
      data-mana-component="alert-modal"
      data-align={align !== "center" ? align : undefined}
      data-state={exiting ? "exit" : "enter"}
      role="alertdialog"
      aria-modal={contained ? undefined : "true"}
      class={cx(className)}
    >
      <h2 class="mana-alert-modal-title">{title}</h2>
      {#if body}<p class="mana-alert-modal-body">{body}</p>{/if}
      {@render children?.()}
      <div class="mana-alert-modal-actions" data-direction={actionsDirection}>
        {#each actions as act, idx (act.id ?? idx)}
          <Button
            variant={act.variant ?? (idx === 0 ? "primary" : "secondary")}
            fullWidth
            text={act.text}
            onclick={() => {
              act.onpress?.();
              close();
            }}
          />
        {/each}
      </div>
    </div>
  </div>
{/snippet}

{#if mounted}
  {#if contained}
    {@render alertBody()}
  {:else}
    <div use:portal>{@render alertBody()}</div>
  {/if}
{/if}
