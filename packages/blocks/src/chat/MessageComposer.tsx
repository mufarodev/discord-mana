import React, { useState, type ReactNode } from "react";
import { cx } from "@mana/core";
import { CirclePlusIcon, SendMessageIcon, Text, Tooltip, XSmallIcon } from "@mana/react";

export interface MessageComposerProps {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  replyingTo?: { author: string; onCancel: () => void } | null;
  onAttachClick?: () => void;
  attachLabel?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  showSendButton?: boolean;
  className?: string;
}

export function MessageComposer({
  value: controlledValue,
  onChange,
  onSubmit,
  placeholder = "Message…",
  disabled = false,
  replyingTo,
  onAttachClick,
  attachLabel = "Add attachment",
  leading,
  trailing,
  showSendButton = true,
  className,
}: MessageComposerProps) {
  const [internal, setInternal] = useState("");
  const current = controlledValue ?? internal;

  const setVal = (next: string) => {
    if (controlledValue === undefined) setInternal(next);
    onChange?.(next);
  };

  const handleSend = () => {
    const trimmed = current.trim();
    if (!trimmed || disabled) return;
    onSubmit?.(trimmed);
    setVal("");
  };

  return (
    <div className={cx("mana-composer-wrap", className)}>
      <div className="mana-composer">
        {replyingTo && (
          <div className="mana-composer-reply-bar">
            <Text tag="span" variant="body-xs/medium" color="text-muted">
              Replying to <strong style={{ color: "var(--text-default)" }}>@{replyingTo.author}</strong>
            </Text>
            <button
              type="button"
              className="mana-composer-btn"
              style={{ width: 22, height: 22 }}
              aria-label="Cancel reply"
              onClick={replyingTo.onCancel}
            >
              <XSmallIcon size="xs" color="currentColor" />
            </button>
          </div>
        )}

        <div className="mana-composer-row">
          {leading !== undefined ? (
            leading
          ) : onAttachClick ? (
            <Tooltip text={attachLabel} position="top">
              <button
                type="button"
                className="mana-composer-btn"
                aria-label={attachLabel}
                disabled={disabled}
                onClick={onAttachClick}
              >
                <CirclePlusIcon size="sm" color="currentColor" />
              </button>
            </Tooltip>
          ) : null}

          <textarea
            rows={1}
            className="mana-composer-input"
            placeholder={placeholder}
            aria-label={placeholder}
            disabled={disabled}
            value={current}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          <div className="mana-composer-trailing">
            {trailing}
            {showSendButton && (
              <Tooltip text="Send" position="top">
                <button
                  type="button"
                  className="mana-composer-btn"
                  aria-label="Send message"
                  disabled={disabled || current.trim().length === 0}
                  onClick={handleSend}
                >
                  <SendMessageIcon size="sm" color="currentColor" />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
