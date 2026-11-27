import React, { type ReactNode } from "react";
import { cx } from "@mana/core";
import {
  HeadphonesDenyIcon,
  HeadphonesIcon,
  MicrophoneDenyIcon,
  MicrophoneIcon,
  PhoneHangUpIcon,
  SettingsIcon,
  Text,
  Tooltip,
} from "@mana/react";

export type UserPresenceStatus = "online" | "idle" | "dnd" | "offline";

export interface UserDockVoiceConnection {
  status?: string;
  channelName: string;
  onDisconnect?: () => void;
}

export interface UserDockProps {
  name: string;
  username?: string;
  statusText?: string;
  status?: UserPresenceStatus;
  avatarSrc?: string;
  avatarFallback?: string;
  muted?: boolean;
  deafened?: boolean;
  onToggleMute?: () => void;
  onToggleDeafen?: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
  voiceConnection?: UserDockVoiceConnection | null;
  extraControls?: ReactNode;
  className?: string;
}

const DEFAULT_STATUS_LABEL: Record<UserPresenceStatus, string> = {
  online: "Online",
  idle: "Idle",
  dnd: "Do Not Disturb",
  offline: "Invisible",
};

export function UserDock({
  name,
  username,
  statusText,
  status = "online",
  avatarSrc,
  avatarFallback,
  muted = false,
  deafened = false,
  onToggleMute,
  onToggleDeafen,
  onSettingsClick,
  onProfileClick,
  voiceConnection,
  extraControls,
  className,
}: UserDockProps) {
  const primarySubtext = statusText ?? DEFAULT_STATUS_LABEL[status];
  const hasRoll = Boolean(username && username !== primarySubtext);
  const initials = (avatarFallback ?? name).slice(0, 2).toUpperCase();

  return (
    <section className={cx("mana-user-dock", className)} aria-label="User area">
      {voiceConnection && (
        <div className="mana-user-dock-voice">
          <div className="mana-user-dock-voice-info">
            <div className="mana-user-dock-voice-status">
              <span className="mana-user-dock-voice-dot" aria-hidden="true" />
              <Text tag="span" variant="body-xs/semibold" color="currentColor">
                {voiceConnection.status ?? "Voice Connected"}
              </Text>
            </div>
            <Text tag="span" variant="body-xs/normal" color="text-muted" className="mana-user-dock-name">
              {voiceConnection.channelName}
            </Text>
          </div>
          {voiceConnection.onDisconnect && (
            <Tooltip text="Disconnect" position="top">
              <button
                type="button"
                className="mana-user-dock-ctrl-btn"
                aria-label="Disconnect"
                onClick={voiceConnection.onDisconnect}
              >
                <PhoneHangUpIcon size="xs" color="currentColor" />
              </button>
            </Tooltip>
          )}
        </div>
      )}

      <div className="mana-user-dock-main">
        <button
          type="button"
          className="mana-user-dock-profile"
          data-has-roll={hasRoll ? "true" : undefined}
          onClick={onProfileClick}
        >
          <span className="mana-user-dock-avatar-wrap">
            <span className="mana-user-dock-avatar" aria-hidden="true">
              {avatarSrc ? <img src={avatarSrc} alt="" /> : initials}
            </span>
            <span
              className="mana-user-dock-status-dot"
              data-status={status}
              aria-label={`Status: ${DEFAULT_STATUS_LABEL[status]}`}
            />
          </span>

          <span className="mana-user-dock-identity">
            <Text tag="span" variant="body-sm/semibold" color="text-strong" className="mana-user-dock-name">
              {name}
            </Text>
            <span className="mana-user-dock-subtext-roll">
              <span className="mana-user-dock-subtext-track">
                <Text tag="span" variant="body-xs/normal" color="text-muted" className="mana-user-dock-subtext-line">
                  {primarySubtext}
                </Text>
                {hasRoll && (
                  <Text tag="span" variant="body-xs/normal" color="text-muted" className="mana-user-dock-subtext-line">
                    {username}
                  </Text>
                )}
              </span>
            </span>
          </span>
        </button>

        <div className="mana-user-dock-controls">
          {extraControls}
          {onToggleMute && (
            <Tooltip text={muted || deafened ? "Unmute" : "Mute"} position="top">
              <button
                type="button"
                className="mana-user-dock-ctrl-btn"
                aria-label={muted || deafened ? "Unmute" : "Mute"}
                aria-pressed={muted || deafened}
                data-danger={muted || deafened ? "true" : undefined}
                onClick={onToggleMute}
              >
                {muted || deafened ? (
                  <MicrophoneDenyIcon size="sm" color="currentColor" />
                ) : (
                  <MicrophoneIcon size="sm" color="currentColor" />
                )}
              </button>
            </Tooltip>
          )}
          {onToggleDeafen && (
            <Tooltip text={deafened ? "Undeafen" : "Deafen"} position="top">
              <button
                type="button"
                className="mana-user-dock-ctrl-btn"
                aria-label={deafened ? "Undeafen" : "Deafen"}
                aria-pressed={deafened}
                data-danger={deafened ? "true" : undefined}
                onClick={onToggleDeafen}
              >
                {deafened ? (
                  <HeadphonesDenyIcon size="sm" color="currentColor" />
                ) : (
                  <HeadphonesIcon size="sm" color="currentColor" />
                )}
              </button>
            </Tooltip>
          )}
          {onSettingsClick && (
            <Tooltip text="User Settings" position="top">
              <button
                type="button"
                className="mana-user-dock-ctrl-btn"
                aria-label="User Settings"
                data-spin-hover="true"
                onClick={onSettingsClick}
              >
                <SettingsIcon size="sm" color="currentColor" />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
    </section>
  );
}
