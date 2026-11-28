<script lang="ts">
  /** Port of React `Modal`: BaseModal + header / notice / body / preview / action bar. */
  import type { Snippet } from "svelte";
  import BaseModal from "./BaseModal.svelte";
  import ModalHeader, { type ModalGraphic } from "./ModalHeader.svelte";
  import ModalActionBar, { type ModalAction } from "./ModalActionBar.svelte";
  import Text from "../primitives/Text.svelte";
  import type { ModalProps } from "./modalTypes.js";


  let {
    open = $bindable(false),
    size,
    title,
    subtitle,
    body,
    dismissable = true,
    paddingSize,
    role,
    animationVariant,
    portal,
    badge,
    badgePosition,
    graphic,
    gradientColor,
    alignCenter,
    titleTextVariant,
    "aria-label": ariaLabel,
    class: className,
    onclose,
    actions,
    actionBarInput,
    notice,
    input,
    preview,
    headerLeading,
    headerTrailing,
    children,
    footer,
  }: ModalProps = $props();

  function close() {
    open = false;
    onclose?.();
  }

  const hasBody = $derived(Boolean(children || input || body));
  const resolvedSize = $derived(size ?? (input || actionBarInput || hasBody ? "md" : "sm"));
</script>

<BaseModal
  {open}
  size={resolvedSize}
  {paddingSize}
  {dismissable}
  {role}
  {animationVariant}
  {portal}
  aria-label={ariaLabel ?? title}
  class={className}
  onclose={close}
>
  {#if title || subtitle || dismissable || headerLeading || headerTrailing}
    <ModalHeader
      {title}
      {titleTextVariant}
      {subtitle}
      {badge}
      {badgePosition}
      {graphic}
      {gradientColor}
      {alignCenter}
      {dismissable}
      onclose={close}
      leading={headerLeading}
      trailing={headerTrailing}
    />
  {/if}
  {#if notice}
    <div class="mana-modal-section mana-modal-notice">{@render notice()}</div>
  {/if}
  {#if hasBody}
    <div class="mana-modal-body-spacer-top"></div>
    {#if input}
      <div class="mana-modal-body-controls">{@render input()}</div>
    {/if}
    <div class="mana-modal-body">
      <div class="mana-modal-body-inner">
        {#if body}
          <Text variant="body-md/normal" color="text-subtle">{body}</Text>
        {/if}
        {@render children?.()}
      </div>
    </div>
    <div class="mana-modal-body-spacer-bottom"></div>
  {/if}
  {#if preview}
    <footer class="mana-modal-section mana-modal-footer">{@render preview()}</footer>
  {/if}
  {#if footer}
    <div class="mana-modal-section mana-modal-action-bar">{@render footer()}</div>
  {:else}
    <ModalActionBar leading={actionBarInput} {actions} actionsFullWidth={actionBarInput == null} />
  {/if}
</BaseModal>
