<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import { cx, type Placement } from "@mana/core";
  import { setContext } from "svelte";
  import FloatingLayer from "../primitives/FloatingLayer.svelte";
  import { MENU_CONTEXT } from "./menuContext.js";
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
    /** Data-driven items. Alternatively compose `MenuItem` / `MenuCheckboxItem` / `MenuGroup` / `MenuSeparator` as children. */
    items?: readonly MenuItemDef[] | undefined;
    children?: Snippet | undefined;
    placement?: Placement | undefined;
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onselect?: ((item: MenuItemDef) => void ) | undefined;
    onchange?: ((item: MenuItemDef, checked: boolean) => void ) | undefined;
    trigger?: (Snippet<[{ toggle: () => void; open: boolean }]>) | undefined;
    itemContent?: Snippet<[MenuItemDef]> | undefined;
  }

  let {
    open = $bindable(false),
    items = [],
    children,
    placement = "bottom-start",
    "aria-label": ariaLabel,
    class: className,
    onselect,
    onchange,
    trigger,
    itemContent,
  }: Props = $props();

  const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemcheckbox"]:not([aria-disabled="true"])';

  let anchorEl = $state<HTMLSpanElement | null>(null);
  let menuEl = $state<HTMLDivElement | null>(null);

  setContext(MENU_CONTEXT, { close });

  function toggle() {
    open = !open;
  }

  function close(restoreFocus: boolean) {
    open = false;
    if (restoreFocus) (anchorEl?.querySelector("button, [tabindex], a, input") as HTMLElement | null)?.focus();
  }

  const getItems = () => Array.from(menuEl?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

  // Focus the first item once the layer has mounted (two frames, like React).
  $effect(() => {
    if (!open) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => getItems()[0]?.focus());
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  });

  function onKeyDown(e: KeyboardEvent) {
    const list = getItems();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      list[(n + list.length) % list.length]?.focus();
    };
    switch (e.key) {
      case "ArrowDown": return go(i < 0 ? 0 : i + 1);
      case "ArrowUp": return go(i < 0 ? -1 : i - 1);
      case "Home": return go(0);
      case "End": return go(-1);
      case "Enter":
      case " ":
        e.preventDefault();
        return (document.activeElement as HTMLElement | null)?.click();
      case "Escape":
        e.preventDefault();
        return close(true);
      case "Tab":
        return close(false);
    }
  }

  function activate(item: MenuItemDef) {
    if (item.disabled) return;
    if (item.type === "checkbox") {
      onchange?.(item, !item.checked);
    } else {
      onselect?.(item);
      close(true);
    }
  }
</script>

<span bind:this={anchorEl} style="display: inline-flex;" aria-haspopup="menu" aria-expanded={open}>
  {@render trigger?.({ toggle, open })}
</span>

<FloatingLayer
  {open}
  onOpenChange={(v) => { open = v; }}
  anchor={anchorEl}
  {placement}
  spacing={8}
  dismissOnEscapeKey={false}
>
  {#snippet layer({ placement: p })}
    <div
      bind:this={menuEl}
      role="menu"
      aria-label={ariaLabel}
      tabindex="-1"
      class={cx("mana-menu", className)}
      data-placement={p}
      onkeydown={onKeyDown}
    >
      {@render children?.()}
      {#each items as item, idx (item.id ?? idx)}
        {#if item.type === "separator"}
          <div class="mana-menu-separator" role="separator"></div>
        {:else if item.type === "group"}
          <div role="group" aria-label={item.label}>
            <div class="mana-menu-group-label" aria-hidden="true">{item.label ?? ""}</div>
          </div>
        {:else}
          {@const isCheckbox = item.type === "checkbox"}
          <div
            class="mana-menu-item mana-text-body-sm-medium"
            role={isCheckbox ? "menuitemcheckbox" : "menuitem"}
            aria-checked={isCheckbox ? (item.checked ? "true" : "false") : undefined}
            aria-disabled={item.disabled ? "true" : undefined}
            data-variant={item.variant === "danger" ? "danger" : undefined}
            tabindex="-1"
            onclick={() => activate(item)}
            onmouseenter={(e) => { if (!item.disabled) e.currentTarget.focus(); }}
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
                <span class="mana-menu-item-label-text">{item.label ?? ""}</span>
                {#if item.subtext}
                  <span class="mana-text-body-xs-normal mana-menu-item-subtext">{item.subtext}</span>
                {/if}
              </span>
              {#if item.trailing && !isCheckbox}
                <span class="mana-menu-item-trailing">{item.trailing}</span>
              {/if}
            {/if}
            {#if isCheckbox}
              <span class="mana-menu-checkbox" data-checked={item.checked || undefined} aria-hidden="true">
                {#if item.checked}
                  <CheckmarkSmallBoldIcon size="xxs" />
                {/if}
              </span>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
  {/snippet}
</FloatingLayer>
