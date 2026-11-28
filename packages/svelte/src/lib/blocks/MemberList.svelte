<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import { getInitials } from "./helpers.js";

  export interface MemberItemDef {
    id: string;
    name: string;
    nameColor?: string | undefined;
    avatarSrc?: string | undefined;
    avatarFallback?: string | undefined;
    avatarColor?: string | undefined;
    status?: "online" | "idle" | "dnd" | "offline" | undefined;
    subtitle?: string | undefined;
  }

  export interface MemberGroupDef {
    id: string;
    label: string;
    count?: number | undefined;
    items: readonly MemberItemDef[];
  }

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onselect"> {
    groups: readonly MemberGroupDef[];
    onselect?: ((member: MemberItemDef) => void ) | undefined;
  }

  let {
    groups,
    "aria-label": ariaLabel = "Members",
    class: className = "",
    onselect,
    ...rest
  }: Props = $props();
</script>

<div class={cx("mana-member-list", className)} role="region" aria-label={ariaLabel} {...rest}>
  {#each groups as group (group.id)}
    <section class="mana-member-group" aria-label={group.label}>
      <div class="mana-member-group-header">{group.label} — {group.count ?? group.items.length}</div>
      <ul class="mana-member-group-items">
        {#each group.items as m (m.id)}
          {@const status = m.status ?? "online"}
          {@const offline = status === "offline"}
          <li>
            <button
              type="button"
              class="mana-member-row"
              data-offline={offline ? "true" : undefined}
              onclick={() => onselect?.(m)}
            >
              <span class="mana-user-dock-avatar-wrap">
                <span
                  class="mana-user-dock-avatar"
                  style={m.avatarColor ? `background-color: ${m.avatarColor};` : undefined}
                  aria-hidden="true"
                >
                  {#if m.avatarSrc}
                    <img src={m.avatarSrc} alt="" />
                  {:else}
                    {m.avatarFallback ?? getInitials(m.name)}
                  {/if}
                </span>
                {#if !offline}
                  <span class="mana-user-dock-status-dot" data-status={status} aria-hidden="true"></span>
                {/if}
              </span>
              <span class="mana-member-info">
                <span class="mana-member-name-row">
                  <span
                    class="mana-member-name mana-text-body-sm-medium"
                    style={m.nameColor ? `color: ${m.nameColor};` : undefined}
                  >
                    {m.name}
                  </span>
                </span>
                {#if m.subtitle}
                  <span class="mana-member-subtext mana-text-body-xs-normal">{m.subtitle}</span>
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>
