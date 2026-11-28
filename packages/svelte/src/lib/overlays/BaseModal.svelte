<script lang="ts">
  /** Port of React `BaseModal`: portal + backdrop + dialog with a 300ms exit phase. */
  import type { Snippet } from "svelte";
  import { untrack } from "svelte";
  import { cx } from "@mana/core";
  import { focusLock, lockBodyScroll, portal as portalAction } from "../actions.js";
  import HeadingLevelProvider from "../HeadingLevelProvider.svelte";

  interface Props {
    open?: boolean | undefined;
    animationVariant?: "default" | "subtle" | undefined;
    size?: "sm" | "md" | "lg" | "xl" | "xxl" | "dynamic" | undefined;
    paddingSize?: "sm" | "md" | "lg" | undefined;
    dismissable?: boolean | undefined;
    role?: "dialog" | "alertdialog" | undefined;
    onclose?: (() => void) | undefined;
    "aria-label"?: string | undefined;
    "aria-labelledby"?: string | undefined;
    portal?: boolean | undefined;
    class?: string | undefined;
    children?: Snippet | undefined;
  }

  let {
    open = true,
    animationVariant = "default",
    size = "md",
    paddingSize = "sm",
    dismissable = true,
    role = "dialog",
    onclose,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    portal = true,
    class: className,
    children,
  }: Props = $props();

  let mounted = $state(untrack(() => open));
  let phase = $state<"enter" | "exit">(untrack(() => (open ? "enter" : "exit")));

  $effect(() => {
    if (open) {
      mounted = true;
      phase = "enter";
    } else if (untrack(() => mounted)) {
      phase = "exit";
      const timer = setTimeout(() => (mounted = false), 300);
      return () => clearTimeout(timer);
    }
  });

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const unlock = lockBodyScroll();
    return unlock;
  });

  $effect(() => {
    if (!open || !dismissable || typeof document === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onclose?.();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
</script>

{#if mounted}
  <div
    use:portalAction={portal}
    class="mana-modal-backdrop"
    data-state={phase}
    role="presentation"
    onclick={(e) => {
      if (dismissable && e.target === e.currentTarget) onclose?.();
    }}
  >
    <div
      class="mana-modal-outer"
      role="presentation"
      onclick={(e) => {
        if (dismissable && e.target === e.currentTarget) onclose?.();
      }}
    >
      <div
        use:focusLock={{ enabled: true }}
        data-dialog="modal"
        {role}
        aria-modal="true"
        tabindex="-1"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        data-mana-component="modal"
        data-size={size}
        data-padding-size={paddingSize}
        data-animation-variant={animationVariant}
        data-state={phase}
        class={cx(className)}
      >
        <HeadingLevelProvider forceLevel={1}>
          {@render children?.()}
        </HeadingLevelProvider>
      </div>
    </div>
  </div>
{/if}
