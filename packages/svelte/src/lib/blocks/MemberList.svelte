<script module lang="ts">
  import type { Snippet } from "svelte";
  import type { UserPresenceStatus } from "./UserDock.svelte";

  export interface MemberItemDef {
    id: string;
    name: string;
    nameColor?: string | undefined;
    avatarSrc?: string | undefined;
    avatarFallback?: string | undefined;
    avatarColor?: string | undefined;
    status?: UserPresenceStatus | undefined;
    subtitle?: string | undefined;
    badge?: Snippet | undefined;
    onClick?: (() => void) | undefined;
  }

  export interface MemberGroupDef {
    id: string;
    label: string;
    count?: number | undefined;
    items: readonly MemberItemDef[];
  }
</script>

<script lang="ts">
  /** Port of the React `MemberList` block. */
  import { cx } from "@mana/core";
  import Text from "../primitives/Text.svelte";

  interface Props {
    groups: readonly MemberGroupDef[];
    "aria-label"?: string | undefined;
    class?: string | undefined;
    onselect?: ((member: MemberItemDef) => void) | undefined;
  }

  let { groups, "aria-label": ariaLabel = "Members", class: className, onselect }: Props = $props();
</script>

<div class={cx("mana-member-list", className)} role="region" aria-label={ariaLabel}>
  {#each groups as group (group.id)}
    <section class="mana-member-group" aria-label={group.label}>
      <div class="mana-member-group-header">{group.label} — {group.count ?? group.items.length}</div>
      <ul class="mana-member-group-items">
        {#each group.items as member (member.id)}
          {@const status = member.status ?? "online"}
          {@const isOffline = status === "offline"}
          {@const initials = (member.avatarFallback ?? member.name).slice(0, 2).toUpperCase()}
          <li>
            <button
              type="button"
              class="mana-member-row"
              data-offline={isOffline ? "true" : undefined}
              onclick={() => {
                member.onClick?.();
                onselect?.(member);
              }}
            >
              <span class="mana-user-dock-avatar-wrap">
                <span class="mana-user-dock-avatar" style={member.avatarColor ? `background-color: ${member.avatarColor}` : undefined} aria-hidden="true">
                  {#if member.avatarSrc}<img src={member.avatarSrc} alt="" />{:else}{initials}{/if}
                </span>
                {#if !isOffline}
                  <span class="mana-user-dock-status-dot" data-status={status} aria-hidden="true"></span>
                {/if}
              </span>

              <span class="mana-member-info">
                <span class="mana-member-name-row">
                  <Text
                    tag="span"
                    variant="body-sm/medium"
                    color={member.nameColor ? "none" : "text-default"}
                    class="mana-member-name"
                    style={member.nameColor ? `color: ${member.nameColor}` : ""}
                  >
                    {member.name}
                  </Text>
                  {#if member.badge}{@render member.badge()}{/if}
                </span>
                {#if member.subtitle != null}
                  <Text tag="span" variant="body-xs/normal" color="text-muted" class="mana-member-subtext">{member.subtitle}</Text>
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>
