<script module lang="ts">
  export interface ActionSheetReaction {
    id: string;
    label: string;
    emoji: string;
  }

  export interface ActionSheetAction {
    id: string;
    label: string;
    sublabel?: string;
    arrow?: boolean;
    variant?: "default" | "danger";
    disabled?: boolean;
  }

  export interface ActionSheetSection {
    id?: string;
    actions: ActionSheetAction[];
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "../buttons/Button.svelte";
  import BottomSheet from "./BottomSheet.svelte";

  interface Props {
    open?: boolean;
    title?: string;
    subtitle?: string;
    showCloseButton?: boolean;
    reactions?: readonly ActionSheetReaction[];
    reactionCaption?: string;
    actions?: ActionSheetAction[];
    sections?: ActionSheetSection[];
    cancelLabel?: string;
    closeOnAction?: boolean;
    contained?: boolean;
    class?: string;
    onclose?: () => void;
    onaction?: (action: ActionSheetAction) => void;
    onreaction?: (reaction: ActionSheetReaction) => void;
    headerIcon?: Snippet;
    children?: Snippet;
  }

  let {
    open = $bindable(false),
    title,
    subtitle,
    showCloseButton = false,
    reactions,
    reactionCaption,
    actions,
    sections,
    cancelLabel,
    closeOnAction = true,
    contained = false,
    class: className = "",
    onclose,
    onaction,
    onreaction,
    headerIcon,
    children,
  }: Props = $props();

  let normalizedSections = $derived<ActionSheetSection[]>(
    sections ?? (actions ? [{ id: "default", actions }] : []),
  );

  function close() {
    open = false;
    onclose?.();
  }
</script>

<BottomSheet
  bind:open
  {title}
  {subtitle}
  {showCloseButton}
  {contained}
  {headerIcon}
  class={className}
  onclose={onclose}
>
  {#if reactions && reactions.length > 0}
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div class="mana-action-sheet-reactions">
        {#each reactions as rx (rx.id)}
          <button
            type="button"
            class="mana-action-sheet-reaction-btn"
            aria-label={rx.label}
            onclick={() => {
              onreaction?.(rx);
              if (closeOnAction) close();
            }}
          >
            {rx.emoji}
          </button>
        {/each}
      </div>
      {#if reactionCaption}
        <div style="text-align:center;font-size:13px;color:var(--text-muted);">{reactionCaption}</div>
      {/if}
    </div>
  {/if}
  {#each normalizedSections as section, idx (section.id ?? idx)}
    <div class="mana-action-sheet-section" role="menu">
      {#each section.actions as action (action.id)}
        <button
          type="button"
          role="menuitem"
          class="mana-action-sheet-row"
          data-variant={action.variant}
          disabled={action.disabled}
          onclick={() => {
            onaction?.(action);
            if (closeOnAction) close();
          }}
        >
          <span class="mana-action-sheet-row-content">
            <span>{action.label}</span>
            {#if action.sublabel}
              <span class="mana-action-sheet-row-sublabel">{action.sublabel}</span>
            {/if}
          </span>
        </button>
      {/each}
    </div>
  {/each}
  {@render children?.()}

  {#snippet footer()}
    {#if cancelLabel}
      <Button variant="secondary" fullWidth text={cancelLabel} onclick={close} />
    {/if}
  {/snippet}
</BottomSheet>
