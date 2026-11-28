<script lang="ts">
  /** Port of React `Popover` on top of FloatingLayer (caret, 160ms scale/fade transition, dismissal). */
  import type { Snippet } from "svelte";
  import type { Placement } from "@mana/core";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import PopoverCaret from "../primitives/PopoverCaret.svelte";
  import Badge from "../primitives/Badge.svelte";
  import Graphic from "../primitives/Graphic.svelte";
  import Heading from "../primitives/Heading.svelte";
  import Text from "../primitives/Text.svelte";
  import Button from "../buttons/Button.svelte";
  import ButtonGroup from "../buttons/ButtonGroup.svelte";
  import CloseButton from "../buttons/CloseButton.svelte";
  import type { ModalAction } from "./ModalActionBar.svelte";
  import type { ModalGraphic } from "./ModalHeader.svelte";

  interface Props {
    open?: boolean | undefined;
    title?: string | undefined;
    body?: string | undefined;
    size?: "sm" | "md" | undefined;
    gradient?: string | undefined;
    placement?: Placement | undefined;
    /** Shows the close button (React `showCloseButton`). */
    dismissable?: boolean | undefined;
    badge?: string | undefined;
    graphic?: ModalGraphic | undefined;
    actions?: readonly ModalAction[] | undefined;
    class?: string | undefined;
    onclose?: (() => void) | undefined;
    trigger?: Snippet<[{ toggle: () => void; open: boolean }]> | undefined;
    /** Replaces the default action buttons (React `footerSlot`). */
    footer?: Snippet | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    title,
    body,
    size = "md",
    gradient,
    placement = "bottom",
    dismissable = true,
    badge,
    graphic,
    actions,
    class: className,
    onclose,
    trigger,
    footer,
    children,
  }: Props = $props();

  let anchorEl = $state<HTMLSpanElement | null>(null);

  function setOpen(v: boolean) {
    open = v;
    if (!v) onclose?.();
  }
</script>

<span bind:this={anchorEl} style="display: inline-flex;">
  {@render trigger?.({ toggle: () => setOpen(!open), open })}
</span>

<FloatingLayer
  {open}
  onOpenChange={setOpen}
  anchor={anchorEl}
  {placement}
  spacing={12}
  transition="popover"
>
  {#snippet layer({ placement: resolved })}
    <div
      data-mana-component="popover"
      data-size={size}
      data-placement={resolved}
      data-gradient={gradient}
      role="dialog"
      class={className}
    >
      <PopoverCaret placement={resolved} withGradient={Boolean(gradient)} />
      {#if dismissable}
        <div class="mana-popover-close">
          <CloseButton onclick={() => setOpen(false)} />
        </div>
      {/if}
      {#if graphic}<Graphic {...graphic} />{/if}
      {#if title || body || badge}
        <div class="mana-popover-header">
          {#if badge}
            <div class="mana-popover-badge"><Badge type={badge} variant="primary" /></div>
          {/if}
          {#if title}
            <Heading variant="heading-md/semibold" class="mana-popover-title">{title}</Heading>
          {/if}
          {#if body}
            <Text variant="body-sm/normal" color="text-subtle" class="mana-popover-body">{body}</Text>
          {/if}
        </div>
      {/if}
      {@render children?.()}
      {#if footer}
        {@render footer()}
      {:else if actions && actions.length > 0}
        <ButtonGroup fullWidth>
          {#each actions as a, i (i)}<Button size="sm" {...a} />{/each}
        </ButtonGroup>
      {/if}
    </div>
  {/snippet}
</FloatingLayer>
