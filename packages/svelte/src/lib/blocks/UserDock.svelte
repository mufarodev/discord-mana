<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cx } from "@mana/core";
  import {
    HeadphonesIcon,
    MicrophoneIcon,
    MicrophoneSlashIcon,
    SettingsIcon,
  } from "../icons/generated.js";
  import { getInitials } from "./helpers.js";

  interface Props extends HTMLAttributes<HTMLElement> {
    name?: string | undefined;
    status?: "online" | "idle" | "dnd" | "offline" | undefined;
    statusText?: string | undefined;
    avatarSrc?: string | undefined;
    muted?: boolean | undefined;
    deafened?: boolean | undefined;
    onprofileclick?: (() => void ) | undefined;
    onmutetoggle?: ((muted: boolean) => void ) | undefined;
    ondeafentoggle?: ((deafened: boolean) => void ) | undefined;
    onsettingsclick?: (() => void ) | undefined;
  }

  let {
    name = "User",
    status = "online",
    statusText,
    avatarSrc,
    muted = $bindable(false),
    deafened = $bindable(false),
    class: className = "",
    onprofileclick,
    onmutetoggle,
    ondeafentoggle,
    onsettingsclick,
    ...rest
  }: Props = $props();
</script>

<section class={cx("mana-user-dock", className)} aria-label="User area" {...rest}>
  <div class="mana-user-dock-main">
    <button type="button" class="mana-user-dock-profile" onclick={onprofileclick}>
      <span class="mana-user-dock-avatar-wrap">
        <span class="mana-user-dock-avatar" aria-hidden="true">
          {#if avatarSrc}<img src={avatarSrc} alt="" />{:else}{getInitials(name)}{/if}
        </span>
        <span class="mana-user-dock-status-dot" data-status={status}></span>
      </span>
      <span class="mana-user-dock-identity">
        <span class="mana-user-dock-name mana-text-body-sm-semibold mana-heading-default-color">{name}</span>
        <span class="mana-user-dock-subtext mana-text-body-xs-normal">{statusText ?? status}</span>
      </span>
    </button>
    <div class="mana-user-dock-controls">
      <button
        type="button"
        class="mana-user-dock-ctrl-btn"
        aria-label={muted ? "Unmute" : "Mute"}
        aria-pressed={muted ? "true" : "false"}
        data-active={muted ? "true" : undefined}
        onclick={() => {
          muted = !muted;
          onmutetoggle?.(muted);
        }}
      >
        {#if muted}<MicrophoneSlashIcon size="sm" />{:else}<MicrophoneIcon size="sm" />{/if}
      </button>
      <button
        type="button"
        class="mana-user-dock-ctrl-btn"
        aria-label={deafened ? "Undeafen" : "Deafen"}
        aria-pressed={deafened ? "true" : "false"}
        data-active={deafened ? "true" : undefined}
        onclick={() => {
          deafened = !deafened;
          ondeafentoggle?.(deafened);
        }}
      >
        <HeadphonesIcon size="sm" />
      </button>
      <button
        type="button"
        class="mana-user-dock-ctrl-btn"
        aria-label="User Settings"
        onclick={onsettingsclick}
      >
        <SettingsIcon size="sm" />
      </button>
    </div>
  </div>
</section>
