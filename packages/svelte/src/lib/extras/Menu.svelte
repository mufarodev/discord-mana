<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import { cx, type Placement } from "@mana/core";
  import { floating, portal } from "../actions.js";
  import type { ManaIconProps } from "../icons/makeIcon.js";
  import { CheckmarkSmallBoldIcon } from "../icons/generated.js";

  export interface MenuItemDef {
    type?: "item" | "checkbox" | "group" | "separator" | undefined;
    id?: string | undefined;
    label?: string | undefined;
    subtext?: string | undefined;
    icon?: Component<ManaIconProps> | undefined;
    trailing?: string | undefined;
    variant?: "default" | "danger" | undefined;
    disabled?: boolean | undefined;
    checked?: boolean | undefined;
    [key: string]: unknown;
  }

  interface Props {
    open?: boolean | undefined;
    items: readonly MenuItemDef[];
    placement?: Placement | undefined;
    onselect?: ((item: MenuItemDef) => void ) | undefined;
    onchange?: ((item: MenuItemDef, checked: boolean) => void ) | undefined;
    trigger?: (Snippet<[{ toggle: () => void; open: boolean }]>) | undefined;
    itemContent?: Snippet<[MenuItemDef]> | undefined;
  }

  let {
    open = $bindable(false),
    items,
    placement = "bottom-start",
    onselect,
    onchange,
    trigger,
    itemContent,
  }: Props = $props();

  let anchorEl = $state<HTMLDivElement | null>(null);
  let menuEl = $state<HTMLDivElement | null>(null);

  function toggle() {
    open = !open;
  }

  $effect(() => {
    if (!open || typeof document === "undefined") return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target || anchorEl?.contains(target) || menuEl?.contains(target)) return;
      open = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") open = false;
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  function activate(item: MenuItemDef) {
    if (item.disabled) return;
    if (item.type === "checkbox") {
      onchange?.(item, !item.checked);
    } else {
      onselect?.(item);
      open = false;
    }
  }
</script>

<div bind:this={anchorEl} style="display: inline-flex;">
  {@render trigger?.({ toggle, open })}
</div>

{#if open}
  <div
    bind:this={menuEl}
    use:portal
    use:floating={{ anchor: anchorEl, placement, spacing: 6 }}
    class={cx("mana-menu mana-floating-layer")}
    role="menu"
    data-placement={placement.startsWith("top") ? "top" : "bottom"}
  >
    {#each items as item, idx (item.id ?? idx)}
      {#if item.type === "separator"}
        <div class="mana-menu-separator" role="separator"></div>
      {:else if item.type === "group"}
        <div class="mana-menu-group-label">{item.label ?? ""}</div>
      {:else}
        {@const isCheckbox = item.type === "checkbox"}
        <div
          class="mana-menu-item"
          role={isCheckbox ? "menuitemcheckbox" : "menuitem"}
          aria-checked={isCheckbox ? (item.checked ? "true" : "false") : undefined}
          aria-disabled={item.disabled ? "true" : undefined}
          data-variant={item.variant === "danger" ? "danger" : undefined}
          tabindex={item.disabled ? -1 : 0}
          onclick={() => activate(item)}
          onkeydown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              activate(item);
            }
          }}
        >
          {#if itemContent}
            {@render itemContent(item)}
          {:else}
            {#if item.icon}
              {@const Icon = item.icon}
              <span class="mana-menu-item-icon" aria-hidden="true">
                <Icon size="sm" />
              </span>
            {/if}
            <span class="mana-menu-item-label">
              <span class="mana-menu-item-label-text mana-text-body-sm-medium">{item.label ?? ""}</span>
              {#if item.subtext}
                <span class="mana-menu-item-subtext mana-text-body-xs-normal">{item.subtext}</span>
              {/if}
            </span>
            {#if item.trailing && !isCheckbox}
              <span class="mana-menu-item-trailing mana-text-body-xs-normal">{item.trailing}</span>
            {/if}
          {/if}
          {#if isCheckbox}
            <span class="mana-menu-checkbox" data-checked={item.checked ? "" : undefined} aria-hidden="true">
              {#if item.checked}
                <CheckmarkSmallBoldIcon size="xs" />
              {/if}
            </span>
          {/if}
        </div>
      {/if}
    {/each}
  </div>
{/if}
