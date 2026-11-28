<script lang="ts">
  /** Port of React `ModalActionBar`. */
  import type { Snippet } from "svelte";
  import type { ComponentProps } from "svelte";
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";
  import ButtonGroup from "../buttons/ButtonGroup.svelte";

  export type ModalAction = ComponentProps<typeof Button>;

  interface Props {
    leading?: Snippet | undefined;
    actions?: readonly ModalAction[] | undefined;
    actionsFullWidth?: boolean | undefined;
  }

  let { leading, actions = [], actionsFullWidth = false }: Props = $props();
</script>

{#if leading || actions.length > 0}
  <footer class="mana-modal-section mana-modal-action-bar">
    {#if leading}
      <div class="mana-modal-action-bar-leading">{@render leading()}</div>
    {/if}
    {#if actions.length > 0}
      <div class={cx("mana-modal-action-bar-trailing", actionsFullWidth && "mana-modal-action-bar-trailing--full-width")}>
        <ButtonGroup fullWidth={actionsFullWidth}>
          {#each actions as act, idx (idx)}
            <Button {...act} />
          {/each}
        </ButtonGroup>
      </div>
    {/if}
  </footer>
{/if}
