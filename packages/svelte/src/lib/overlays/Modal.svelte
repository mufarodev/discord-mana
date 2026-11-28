<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal } from "../actions.js";
  import CloseButton from "../buttons/CloseButton.svelte";

  interface Props {
    open?: boolean | undefined;
    size?: "sm" | "md" | "lg" | "dynamic" | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    dismissable?: boolean | undefined;
    paddingSize?: "sm" | "md" | "lg" | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onclose?: ((() => void) ) | undefined;
    headerTrailing?: Snippet | undefined;
    children?: Snippet | undefined;
    footer?: Snippet | undefined;
  }

  let {
    open = $bindable(false),
    size = "md",
    title,
    subtitle,
    dismissable = true,
    paddingSize,
    "aria-label": ariaLabel,
    class: className = "",
    onclose,
    headerTrailing,
    children,
    footer,
  }: Props = $props();

  function close() {
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (dismissable && e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  });
</script>

{#if open}
  <div
    use:portal
    class="mana-modal-backdrop"
    role="presentation"
    onclick={(e) => {
      if (dismissable && e.target === e.currentTarget) close();
    }}
  >
    <div
      class="mana-modal-outer"
      role="presentation"
      onclick={(e) => {
        if (dismissable && e.target === e.currentTarget) close();
      }}
    >
      <div
        use:focusLock={{ enabled: true }}
        data-mana-component="modal"
        data-size={size}
        data-padding-size={paddingSize}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? ariaLabel ?? "Dialog"}
        tabindex="-1"
        class={cx(className)}
      >
        {#if title || subtitle || headerTrailing || dismissable}
          <div class="mana-modal-section mana-modal-header">
            <div class="mana-modal-header-layout">
              <div class="mana-modal-header-main">
                {#if title}
                  <h2 class="mana-modal-header-title mana-text-heading-lg-semibold mana-heading-default-color">
                    {title}
                  </h2>
                {/if}
                {#if subtitle}
                  <div class="mana-modal-header-subtitle mana-text-body-sm-normal" style="color: var(--text-subtle);">
                    {subtitle}
                  </div>
                {/if}
              </div>
              {#if headerTrailing || dismissable}
                <div class="mana-modal-header-trailing">
                  {#if headerTrailing}
                    {@render headerTrailing()}
                  {/if}
                  {#if dismissable}
                    <CloseButton onclick={close} />
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        {/if}

        <div class="mana-modal-body">
          <div class="mana-modal-body-inner">
            {@render children?.()}
          </div>
        </div>

        {#if footer}
          <div class="mana-modal-section mana-modal-action-bar">
            {@render footer()}
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
