<script module lang="ts">
  export type UserPresenceStatus = "online" | "idle" | "dnd" | "offline";

  export interface UserDockVoiceConnection {
    status?: string | undefined;
    channelName: string;
    onDisconnect?: (() => void) | undefined;
  }
</script>

<script lang="ts">
  /** Port of the React `UserDock` block (voice strip + profile + mute / deafen / settings). */
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import {
    HeadphonesDenyIcon,
    HeadphonesIcon,
    MicrophoneDenyIcon,
    MicrophoneIcon,
    PhoneHangUpIcon,
    SettingsIcon,
  } from "../icons/generated.js";
  import Tooltip from "../overlays/Tooltip.svelte";
  import Text from "../primitives/Text.svelte";

  const DEFAULT_STATUS_LABEL: Record<UserPresenceStatus, string> = {
    online: "Online",
    idle: "Idle",
    dnd: "Do Not Disturb",
    offline: "Invisible",
  };

  interface Props {
    name?: string | undefined;
    username?: string | undefined;
    statusText?: string | undefined;
    status?: UserPresenceStatus | undefined;
    avatarSrc?: string | undefined;
    avatarFallback?: string | undefined;
    muted?: boolean | undefined;
    deafened?: boolean | undefined;
    voiceConnection?: UserDockVoiceConnection | null | undefined;
    extraControls?: Snippet | undefined;
    class?: string | undefined;
    onprofileclick?: (() => void) | undefined;
    onmutetoggle?: ((muted: boolean) => void) | undefined;
    ondeafentoggle?: ((deafened: boolean) => void) | undefined;
    onsettingsclick?: (() => void) | undefined;
  }

  let {
    name = "User",
    username,
    statusText,
    status = "online",
    avatarSrc,
    avatarFallback,
    muted = $bindable(false),
    deafened = $bindable(false),
    voiceConnection,
    extraControls,
    class: className,
    onprofileclick,
    onmutetoggle,
    ondeafentoggle,
    onsettingsclick,
  }: Props = $props();

  const primarySubtext = $derived(statusText ?? DEFAULT_STATUS_LABEL[status]);
  const hasRoll = $derived(Boolean(username && username !== primarySubtext));
  const initials = $derived((avatarFallback ?? name).slice(0, 2).toUpperCase());
  const muteState = $derived(muted || deafened);
</script>

<section class={cx("mana-user-dock", className)} aria-label="User area">
  {#if voiceConnection}
    <div class="mana-user-dock-voice">
      <div class="mana-user-dock-voice-info">
        <div class="mana-user-dock-voice-status">
          <span class="mana-user-dock-voice-dot" aria-hidden="true"></span>
          <Text tag="span" variant="body-xs/semibold" color="currentColor">{voiceConnection.status ?? "Voice Connected"}</Text>
        </div>
        <Text tag="span" variant="body-xs/normal" color="text-muted" class="mana-user-dock-name">{voiceConnection.channelName}</Text>
      </div>
      {#if voiceConnection.onDisconnect}
        <Tooltip text="Disconnect" position="top">
          <button type="button" class="mana-user-dock-ctrl-btn" aria-label="Disconnect" onclick={voiceConnection.onDisconnect}>
            <PhoneHangUpIcon size="xs" color="currentColor" />
          </button>
        </Tooltip>
      {/if}
    </div>
  {/if}

  <div class="mana-user-dock-main">
    <button type="button" class="mana-user-dock-profile" data-has-roll={hasRoll ? "true" : undefined} onclick={onprofileclick}>
      <span class="mana-user-dock-avatar-wrap">
        <span class="mana-user-dock-avatar" aria-hidden="true">
          {#if avatarSrc}<img src={avatarSrc} alt="" />{:else}{initials}{/if}
        </span>
        <span class="mana-user-dock-status-dot" data-status={status} aria-label="Status: {DEFAULT_STATUS_LABEL[status]}"></span>
      </span>

      <span class="mana-user-dock-identity">
        <Text tag="span" variant="body-sm/semibold" color="text-strong" class="mana-user-dock-name">{name}</Text>
        <span class="mana-user-dock-subtext-roll">
          <span class="mana-user-dock-subtext-track">
            <Text tag="span" variant="body-xs/normal" color="text-muted" class="mana-user-dock-subtext-line">{primarySubtext}</Text>
            {#if hasRoll}
              <Text tag="span" variant="body-xs/normal" color="text-muted" class="mana-user-dock-subtext-line">{username}</Text>
            {/if}
          </span>
        </span>
      </span>
    </button>

    <div class="mana-user-dock-controls">
      {#if extraControls}{@render extraControls()}{/if}
      {#if onmutetoggle}
        <Tooltip text={muteState ? "Unmute" : "Mute"} position="top">
          <button
            type="button"
            class="mana-user-dock-ctrl-btn"
            aria-label={muteState ? "Unmute" : "Mute"}
            aria-pressed={muteState}
            data-danger={muteState ? "true" : undefined}
            onclick={() => {
              muted = !muted;
              onmutetoggle?.(muted);
            }}
          >
            {#if muteState}<MicrophoneDenyIcon size="sm" color="currentColor" />{:else}<MicrophoneIcon size="sm" color="currentColor" />{/if}
          </button>
        </Tooltip>
      {/if}
      {#if ondeafentoggle}
        <Tooltip text={deafened ? "Undeafen" : "Deafen"} position="top">
          <button
            type="button"
            class="mana-user-dock-ctrl-btn"
            aria-label={deafened ? "Undeafen" : "Deafen"}
            aria-pressed={deafened}
            data-danger={deafened ? "true" : undefined}
            onclick={() => {
              deafened = !deafened;
              ondeafentoggle?.(deafened);
            }}
          >
            {#if deafened}<HeadphonesDenyIcon size="sm" color="currentColor" />{:else}<HeadphonesIcon size="sm" color="currentColor" />{/if}
          </button>
        </Tooltip>
      {/if}
      {#if onsettingsclick}
        <Tooltip text="User Settings" position="top">
          <button type="button" class="mana-user-dock-ctrl-btn" aria-label="User Settings" data-spin-hover="true" onclick={onsettingsclick}>
            <SettingsIcon size="sm" color="currentColor" />
          </button>
        </Tooltip>
      {/if}
    </div>
  </div>
</section>
