<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, portal } from "../actions.js";
  import CloseButton from "../buttons/CloseButton.svelte";

  interface Props {
    open?: boolean;
    size?: "sm" | "md" | "lg" | "dynamic";
    title?: string;
    subtitle?: string;
    dismissable?: boolean;
    paddingSize?: "sm" | "md" | "lg";
    "aria-label"?: string;
    class?: string;
    onclose?: () => void;
    children?: Snippet;
    footer?: Snippet;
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
    children,
    footer,
  }: Props = $props();

  function close() {
    open = false;
    onclose?.();
  }

  $effect(() => {
    if (!open || !dismissable || typeof document === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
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
        {#if title || subtitle || dismissable}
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
              {#if dismissable}
                <div class="mana-modal-header-trailing">
                  <CloseButton onclick={close} />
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
