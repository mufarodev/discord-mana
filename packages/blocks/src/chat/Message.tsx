import { useState, type KeyboardEvent, type ReactNode } from "react";
import { ReactionPlusIcon, Tooltip } from "@mana/react";
import { Markdown, type MarkdownContextValue } from "../markdown";
import { twemojiUrl } from "../markdown/renderers";
import { Embed, type ApiEmbed } from "./Embed";
import { MessageComponents, isComponentsV2, type ApiComponent } from "./ComponentsV2";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface MessageReplyRef {
  author: string;
  authorColor?: string;
  avatarSrc?: string;
  preview: ReactNode;
  onClick?: () => void;
}
export interface MessageReaction { id: string; emoji: ReactNode; count: number; active?: boolean; onClick?: () => void }
export interface MessageAction { id: string; label: string; icon: ReactNode; variant?: "default" | "destructive"; onClick: () => void }

export interface AppTagProps {
  label?: string;
  verified?: boolean;
  className?: string;
}

export function AppTag({ label = "APP", verified = false, className }: AppTagProps) {
  return (
    <span className={cx("botTag_feVUtO", "botTagRegular_feVUtO", "rem_feVUtO", "botTag_2i8Bfm", "botTagCozy_2i8Bfm", className)}>
      {verified && (
        <svg className="botTagVerified_feVUtO" aria-label="Verified App" width="16" height="16" viewBox="0 0 16 15.2">
          <path d="M7.4,11.17,4,8.62,5,7.26l2,1.53L10.64,4l1.36,1Z" fill="currentColor" />
        </svg>
      )}
      <span className="botText_feVUtO">{label}</span>
    </span>
  );
}

export interface ServerTagProps {
  icon?: ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
}

export function ServerTag({ icon, label, onClick, className }: ServerTagProps) {
  return (
    <span
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => activate(e, onClick) : undefined}
      className={cx(
        "chipletContainerInner_k8jyN7",
        "chipletContainerInline_k8jyN7",
        "clanTagChiplet_2i8Bfm",
        onClick && "clickable_k8jyN7",
        className,
      )}
    >
      <span className="text_k8jyN7">
        {icon != null && (
          <span className="badge_k8jyN7" aria-hidden>
            {typeof icon === "string" ? <img src={icon} alt="" width={12} height={12} /> : icon}
          </span>
        )}
        <span className="tagText_k8jyN7">{label}</span>
      </span>
    </span>
  );
}

export type GuildTagProps = ServerTagProps;
export const GuildTag = ServerTag;

export interface MessageEmbedField { name: string; value: string; inline?: boolean }
export interface MessageEmbedProps {
  provider?: string;
  author?: { name: string; iconSrc?: string; url?: string };
  title?: string;
  url?: string;
  description?: string;
  color?: string | number;
  fields?: MessageEmbedField[];
  thumbnailSrc?: string;
  imageSrc?: string;
  footer?: string;
  footerIconSrc?: string;
  timestamp?: string;
  className?: string;
  markdown?: MarkdownContextValue;
}
export function MessageEmbed({ provider, author, title, url, description, color, fields, thumbnailSrc, imageSrc, footer, footerIconSrc, timestamp, className, markdown }: MessageEmbedProps) {
  const num = typeof color === "number" ? color : color?.startsWith("#") ? parseInt(color.slice(1), 16) : undefined;
  return (
    <Embed
      className={className}
      markdown={markdown}
      embed={{
        type: "rich", title, description, url, color: num, timestamp,
        provider: provider ? { name: provider } : undefined,
        author: author ? { name: author.name, url: author.url, icon_url: author.iconSrc } : undefined,
        fields,
        thumbnail: thumbnailSrc ? { url: thumbnailSrc } : undefined,
        image: imageSrc ? { url: imageSrc } : undefined,
        footer: footer ? { text: footer, icon_url: footerIconSrc } : undefined,
      }}
    />
  );
}

export interface MessageDividerProps {
  label?: ReactNode;
  unread?: boolean;
  unreadLabel?: string;
  className?: string;
}
export function MessageDivider({ label, unread = false, unreadLabel = "new", className }: MessageDividerProps) {
  return (
    <div role="separator" className={cx(className, "divider_4TfzT5", unread && "isUnread_4TfzT5", label != null && "hasContent_4TfzT5")}>
      {label != null && <span className="content_4TfzT5">{label}</span>}
      {unread && (
        <span className="unreadPill_4TfzT5 endCap_4TfzT5">
          <svg className="unreadPillCap_4TfzT5" width="8" height="13" viewBox="0 0 8 13" aria-hidden>
            <path className="unreadPillCapStroke_4TfzT5" stroke="currentColor" fill="transparent" d="M8.16639 0.5H9C10.933 0.5 12.5 2.067 12.5 4V9C12.5 10.933 10.933 12.5 9 12.5H8.16639C7.23921 12.5 6.34992 12.1321 5.69373 11.4771L0.707739 6.5L5.69373 1.52292C6.34992 0.86789 7.23921 0.5 8.16639 0.5Z" />
          </svg>
          {unreadLabel}
        </span>
      )}
    </div>
  );
}

export interface MessageItemProps {
  author: string;
  authorColor?: string;
  avatarSrc?: string;
  avatarFallback?: string;
  badges?: ReactNode;
  timestamp?: string;
  isoTimestamp?: string;
  compactTimestamp?: string;
  grouped?: boolean;
  replyTo?: MessageReplyRef;
  edited?: boolean;
  mentioned?: boolean;
  selected?: boolean;
  content?: string;
  markdown?: MarkdownContextValue;
  children?: ReactNode;
  actions?: MessageAction[];
  reactions?: MessageReaction[];
  onAddReaction?: () => void;
  embeds?: ApiEmbed[];
  components?: ApiComponent[];
  accessory?: ReactNode;
  state?: "sending" | "failed";
  onAuthorClick?: () => void;
  className?: string;
}

function Avatar({ src, name, onClick, reply }: { src?: string; name: string; onClick?: () => void; reply?: boolean }) {
  const fallback = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="hsl(${[...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)} 55% 45%)"/><text x="40" y="52" font-family="sans-serif" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${name.slice(0, 1).toUpperCase()}</text></svg>`)}`;
  return <img src={src ?? fallback} alt=" " aria-hidden onClick={onClick} className={reply ? "replyAvatar_2i8Bfm" : cx("avatar_2i8Bfm", onClick && "clickable_2i8Bfm")} />;
}

export function MessageItem({
  author, authorColor, avatarSrc, badges, timestamp, isoTimestamp, compactTimestamp, grouped = false, replyTo, edited, mentioned, selected,
  content, markdown, children, actions, reactions, onAddReaction, embeds, components, accessory, state, onAuthorClick, className,
}: MessageItemProps) {
  const v2 = components != null && isComponentsV2(components);
  const showHeader = !grouped || replyTo != null;
  const body = children ?? (content != null ? <Markdown content={content} wrap={false} {...markdown} /> : null);
  return (
    <div role="listitem" className={cx("cv-message", className)} data-group-start={showHeader ? "true" : undefined} data-mentioned={mentioned ? "true" : undefined} data-selected={selected ? "true" : undefined}>
      <div className={cx("wrapper_2i8Bfm", "cozy_2i8Bfm", "zalgo_2i8Bfm", replyTo && "hasReply_2i8Bfm")} role="article" tabIndex={-1}>
        {replyTo && (
          <div className="repliedMessage_2i8Bfm messageSpine_2i8Bfm" aria-label={`${author} replying to ${replyTo.author}`}>
            <Avatar src={replyTo.avatarSrc} name={replyTo.author} reply />
            <span className="username_2i8Bfm" style={replyTo.authorColor ? { color: replyTo.authorColor } : undefined}>@{replyTo.author}</span>
            <button type="button" className="repliedTextPreview_2i8Bfm clickable_2i8Bfm" onClick={replyTo.onClick} style={{ background: "none", border: 0, color: "inherit", cursor: replyTo.onClick ? "pointer" : "default", font: "inherit", padding: 0, textAlign: "start" }}>
              <span className="repliedTextContent_2i8Bfm">
                {typeof replyTo.preview === "string" ? <Markdown content={replyTo.preview} wrap={false} formatInline noStyleAndInteraction {...markdown} /> : replyTo.preview}
              </span>
            </button>
          </div>
        )}
        <div className="contents_2i8Bfm">
          {showHeader ? (
            <>
              <Avatar src={avatarSrc} name={author} onClick={onAuthorClick} />
              <h3 className="header_2i8Bfm">
                <span className="headerText_2i8Bfm">
                  <span
                    role={onAuthorClick ? "button" : undefined}
                    tabIndex={onAuthorClick ? 0 : undefined}
                    className={cx("username_2i8Bfm", onAuthorClick && "clickable_2i8Bfm")}
                    style={authorColor ? { color: authorColor } : undefined}
                    onClick={onAuthorClick}
                  >
                    {author}
                  </span>
                  {badges}
                </span>
                {timestamp && (
                  <span className="timestamp_2i8Bfm timestampInline_2i8Bfm">
                    <time dateTime={isoTimestamp}><i className="separator_2i8Bfm" aria-hidden> — </i>{timestamp}</time>
                  </span>
                )}
              </h3>
            </>
          ) : (
            (compactTimestamp ?? timestamp) && (
              <span className="timestamp_2i8Bfm alt_2i8Bfm timestampVisibleOnHover_2i8Bfm" data-slot="timestamp-alt">
                <time dateTime={isoTimestamp}><i className="separator_2i8Bfm" aria-hidden>[</i>{compactTimestamp ?? timestamp}<i className="separator_2i8Bfm" aria-hidden>]</i></time>
              </span>
            )
          )}
          {(body != null || edited || !v2) && <div className={cx("markup_ku1OHH", "messageContent_2i8Bfm", state === "sending" && "isSending_2i8Bfm", state === "failed" && "isFailed_2i8Bfm")}>
            {body}
            {edited && (
              <span className="timestamp_2i8Bfm timestampInline_2i8Bfm">
                <time><span className="edited_2i8Bfm">(edited)</span></time>
              </span>
            )}
          </div>}
        </div>
        {(embeds?.length || components?.length || accessory || (reactions && reactions.length > 0) || onAddReaction) && (
          <div className="container_YUQhib">
            {embeds?.map((e, i) => <Embed key={i} embed={e} markdown={markdown} />)}
            {components && <MessageComponents components={components} markdown={markdown} />}
            {accessory}
            {((reactions && reactions.length > 0) || onAddReaction) && (
              <div className="reactions_UNkajC" role="group" aria-label="Reactions">
                {reactions?.map((r) => (
                  <Reaction key={r.id} reaction={r} />
                ))}
                {onAddReaction && (
                  <div role="button" tabIndex={0} aria-label="Add Reaction" className="reactionBtn_UNkajC" onClick={onAddReaction} onKeyDown={(e) => activate(e, onAddReaction)}>
                    <ReactionPlusIcon size="custom" className="icon_UNkajC" />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {actions && actions.length > 0 && (
          <div className="cv-message-actions" role="toolbar" aria-label="Message actions">
            {actions.map((a) => (
              <Tooltip key={a.id} text={a.label} position="top">
                <button type="button" className="cv-message-action" data-variant={a.variant ?? "default"} aria-label={a.label} onClick={a.onClick}>{a.icon}</button>
              </Tooltip>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function activate(e: KeyboardEvent<HTMLElement>, fn?: () => void) {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn?.(); }
}

const IMAGE_URL_RE = /^(https?:\/\/|data:image\/|\/)/i;

function ReactionEmoji({ emoji }: { emoji: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (typeof emoji !== "string") return <>{emoji}</>;
  if (failed) return <span className="emoji-text">{emoji}</span>;
  const src = IMAGE_URL_RE.test(emoji) ? emoji : twemojiUrl(emoji);
  return <img className="emoji" src={src} alt={IMAGE_URL_RE.test(emoji) ? "" : emoji} draggable={false} onError={() => setFailed(true)} />;
}

function Reaction({ reaction: r }: { reaction: MessageReaction }) {
  const minWidth = Math.max(1, Math.ceil(Math.log10(Math.max(1, r.count) + 1))) * 12;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={r.active ?? false}
      className={cx("reaction_UNkajC reactionInner_UNkajC", r.active && "reactionMe_UNkajC")}
      onClick={r.onClick}
      onKeyDown={(e) => activate(e, r.onClick)}
    >
      <ReactionEmoji emoji={r.emoji} />
      <div className="reactionCount_UNkajC" style={{ minWidth }}>{r.count}</div>
    </div>
  );
}

export interface MessageListProps { children?: ReactNode; className?: string; "aria-label"?: string }
export function MessageList({ children, className, "aria-label": ariaLabel = "Messages" }: MessageListProps) {
  return (
    <div className={cx("cv-message-list", className)} role="log" aria-label={ariaLabel}>
      <div role="list" className="cv-message-list-inner">{children}</div>
    </div>
  );
}
