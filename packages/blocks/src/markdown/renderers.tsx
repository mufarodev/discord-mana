import { createContext, Fragment, useContext, useState, type ReactNode, type ComponentType } from "react";
import { AttachmentIcon, ForumIcon, LockIcon, TextIcon, Tooltip } from "@mana/react";
import type { MdNode } from "./ast";
import { CodeBlock } from "./code";
import { JumboCtx, useMarkdownContext } from "./context";
import { normalizeLink } from "./link";
import { formatTimestamp } from "./timestamp";

const str = (v: bigint | string | number) => String(v);
const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export const twemojiUrl = (s: string) => {
  const raw = s.includes("\u200d") ? s : s.replaceAll("\ufe0f", "");
  return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${[...raw].map((c) => c.codePointAt(0)!.toString(16)).join("-")}.svg`;
};
function Emoji({ src, alt, name, jumbo }: { src: string; alt: string; name: string; jumbo: boolean }) {
  return (
    <span className={cx("emojiContainer_lTEMT6", jumbo && "emojiJumbo_lTEMT6")} title={name}>
      <img className={cx("emoji", jumbo && "jumboable")} src={src} alt={alt} draggable={false} />
    </span>
  );
}

const RevealedCtx = createContext<{ revealed: Set<number>; reveal: (id: number) => void } | null>(null);
export function SpoilerScope({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  return <RevealedCtx.Provider value={{ revealed, reveal: (id) => setRevealed((s) => new Set(s).add(id)) }}>{children}</RevealedCtx.Provider>;
}
function Spoiler({ id, children }: { id: number; children: ReactNode }) {
  const scope = useContext(RevealedCtx);
  const [local, setLocal] = useState(false);
  const [hovered, setHovered] = useState(false);
  const visible = scope ? scope.revealed.has(id) : local;
  const reveal = (e: React.SyntheticEvent) => {
    if (visible) return;
    e.preventDefault(); e.stopPropagation();
    scope ? scope.reveal(id) : setLocal(true);
  };
  return (
    <span
      role={visible ? undefined : "button"}
      tabIndex={visible ? undefined : 0}
      aria-label={visible ? undefined : "Spoiler"}
      aria-expanded={visible}
      onClick={visible ? undefined : reveal}
      onKeyDown={visible ? undefined : (e) => (e.key === "Enter" || e.key === " ") && reveal(e)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cx("spoilerContent_0_7_Rr", "spoilerContainer_0_7_Rr", "inline_0_7_Rr", !visible && "hidden_0_7_Rr hiddenSpoiler_0_7_Rr", !visible && hovered && "hovered_0_7_Rr")}
    >
      <span className="obscuredTextContent_0_7_Rr">
        <span aria-hidden={!visible} {...(!visible ? { inert: true } : {})} className="obscuredTextContentInner_0_7_Rr">{children}</span>
      </span>
    </span>
  );
}

function hex(n: number) { return `#${(n & 0xffffff).toString(16).padStart(6, "0")}`; }
function rgba(n: number, a: number) { return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`; }
function MentionPill({ children, color, className, onClick, role }: { children: ReactNode; color?: string | number; className?: string; onClick?: () => void; role?: string }) {
  const { noStyleAndInteraction } = useMarkdownContext();
  const [hover, setHover] = useState(false);
  const style: React.CSSProperties = {};
  if (color != null && color !== 0 && color !== "") {
    const c = typeof color === "number" ? hex(color) : color;
    style.color = c;
    if (typeof color === "number") style.backgroundColor = rgba(color, hover ? 0.3 : 0.1);
  }
  const interactive = !noStyleAndInteraction && onClick != null;
  return (
    <span
      role={role ?? (interactive ? "button" : undefined)}
      tabIndex={interactive ? 0 : -1}
      onClick={interactive ? (e) => { e.stopPropagation(); onClick(); } : undefined}
      onKeyDown={interactive ? (e) => e.key === "Enter" && onClick() : undefined}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={style}
      className={cx("mention", "wrapper_NDaLCQ", interactive && "interactive", className)}
    >
      {children}
    </span>
  );
}
function ChannelMention({ id }: { id: string }) {
  const ctx = useMarkdownContext();
  const ch = ctx.channels?.[id];
  const Icon = ch?.locked ? LockIcon : ch?.kind === "forum" ? ForumIcon : TextIcon;
  return (
    <MentionPill className="channelMention" role="link" onClick={() => ctx.onMention?.("channel", id)}>
      <Icon size="custom" width={16} height={16} color="currentColor" style={{ marginInlineEnd: 2, verticalAlign: "-0.2em" }} />
      {ch ? (ch.locked ? "No Access" : ch.name) : <em>unknown-channel</em>}
    </MentionPill>
  );
}

type R = ComponentType<any>;
export const renderers: Record<string, R> = {
  text: ({ children }) => <>{children}</>,
  paragraph: ({ children, siblings, index }) => {
    const { formatInline } = useMarkdownContext();
    const last = index === siblings.length - 1;
    return formatInline ? <>{children}{last ? null : " "}</> : <span>{children}{last ? null : <br />}</span>;
  },
  empty: () => <>{useMarkdownContext().formatInline ? " " : "\n"}</>,
  emoji: ({ type, value }) => {
    const jumbo = useContext(JumboCtx);
    const ctx = useMarkdownContext();
    if (type === "unicode") return <Emoji src={twemojiUrl(value)} alt={value} name={value} jumbo={jumbo} />;
    const id = str(value.id);
    const name = `:${ctx.emojis?.[id] ?? value.name}:`;
    return <Emoji src={`https://cdn.discordapp.com/emojis/${id}.${value.animated ? "gif" : "webp"}?size=48&quality=lossless`} alt={name} name={name} jumbo={jumbo} />;
  },
  link: ({ text, url, title, children }) => {
    const ctx = useMarkdownContext();
    const norm = normalizeLink(url);
    const masked = text != null && text.length > 0;
    const tooltip = masked ? (title ? `${title}\n\n(${url})` : url) : title ?? url;
    if (ctx.noStyleAndInteraction) return <span title={tooltip}>{children}</span>;
    return (
      <a href={norm?.target ?? url} title={tooltip} target="_blank" rel="noreferrer noopener" onClick={(e) => ctx.onLink?.(norm?.target ?? url, e)}>
        <span>{masked ? children : norm?.displayTarget ?? url}</span>
      </a>
    );
  },
  list: ({ type, value, items, children }) => {
    const { formatInline } = useMarkdownContext();
    const cls = formatInline ? "inlineFormat_ku1OHH" : undefined;
    if (type === "ordered") {
      const total = (value + items.length - 1).toString().length;
      return <ol start={value} className={cls} style={{ "--totalCharacters": total, "--olCounterStart": value - 1 } as React.CSSProperties}>{children}</ol>;
    }
    return <ul className={cls}>{children}</ul>;
  },
  listItem: ({ children }) => <li>{children}</li>,
  code: ({ children }) => <code className="inline">{children}</code>,
  code_block: ({ language, content }) => {
    const { formatInline } = useMarkdownContext();
    if (formatInline) return <code className="inline">{content.replace(/^\n+|\n+$/g, "").replaceAll("\n", " ")}</code>;
    return <CodeBlock code={content} lang={language} />;
  },
  quote: ({ children }) => (
    <div className="blockquoteContainer_ku1OHH"><div className="blockquoteDivider_ku1OHH" /><blockquote>{children}</blockquote></div>
  ),
  bold: ({ children }) => <strong>{children}</strong>,
  italic: ({ children }) => <em>{children}</em>,
  underline: ({ children }) => <u>{children}</u>,
  strikethrough: ({ children }) => <s>{children}</s>,
  heading: ({ level, children }) => {
    const Tag = `h${level}` as "h1";
    return <Tag className={useMarkdownContext().formatInline ? "inlineFormat_ku1OHH" : undefined}>{children}</Tag>;
  },
  subtext: ({ children }) => <small className={useMarkdownContext().formatInline ? "inlineFormat_ku1OHH" : undefined}>{children}</small>,
  spoiler: ({ id, children }) => <Spoiler id={id}>{children}</Spoiler>,
  timestamp: ({ value, style }) => {
    const { noStyleAndInteraction } = useMarkdownContext();
    const t = formatTimestamp(value, style);
    if (t == null) return null;
    const pill = <span className="timestamp_ku1OHH">{t.formatted}</span>;
    if (noStyleAndInteraction) return pill;
    return (
      <Tooltip text={t.full} position="top">
        {pill}
      </Tooltip>
    );
  },
  mention: ({ type, value }) => {
    const ctx = useMarkdownContext();
    switch (type) {
      case "user": {
        const id = str(value);
        const u = ctx.users?.[id];
        return <MentionPill onClick={() => ctx.onMention?.("user", id)}>@{u?.name ?? "unknown-user"}</MentionPill>;
      }
      case "role": {
        const id = str(value);
        const r = ctx.roles?.[id];
        return <MentionPill color={r?.color} onClick={() => ctx.onMention?.("role", id)}>@{r?.name ?? "unknown-role"}</MentionPill>;
      }
      case "channel": return <ChannelMention id={str(value)} />;
      case "everyone": case "here": return <MentionPill onClick={() => ctx.onMention?.(type)}>@{type}</MentionPill>;
      case "command": return <MentionPill>{value.name.startsWith("/") ? value.name : `/${value.name}`}</MentionPill>;
      case "game": return <MentionPill>@game</MentionPill>;
      case "static": return <MentionPill className="channelMention">{value.type.replace("_", " ")}</MentionPill>;
    }
  },
};

function Node({ node, siblings, index }: { node: MdNode; siblings: MdNode[]; index: number }) {
  const R = renderers[node.type];
  if (!R) throw new Error(`Attempted to render "${node.type}" but no renderer was provided`);
  const base = { node, siblings, index };
  const kids = (nodes: MdNode[]) => <AstView nodes={nodes} />;
  switch (node.type) {
    case "paragraph": case "bold": case "italic": case "underline": case "strikethrough": case "quote":
      return <R {...base}>{kids(node.value)}</R>;
    case "mention": case "timestamp": case "emoji": case "code_block":
      return <R {...base} {...(node.value as object)} />;
    case "link": return <R {...base} {...node.value}>{node.value.text ? kids(node.value.text) : node.value.url}</R>;
    case "text": case "code": return <R {...base}>{node.value}</R>;
    case "heading": return <R {...base} level={node.value.level}>{kids(node.value.content)}</R>;
    case "spoiler": return <R {...base} id={node.value.id}>{kids(node.value.content)}</R>;
    case "subtext": return <R {...base}>{kids(node.value.content)}</R>;
    case "list": {
      const Item = renderers.listItem;
      return (
        <R {...base} {...node.value}>
          {node.value.items.map((it, i) => <Item key={i} node={it} siblings={node.value.items} index={i}>{kids(it.content)}</Item>)}
        </R>
      );
    }
    case "empty": return <R />;
    default: throw new TypeError(`Unknown node type "${(node as MdNode).type}"`);
  }
}
export function AstView({ nodes }: { nodes: MdNode[] }) {
  return <Fragment>{nodes.map((n, i) => <Node key={i} node={n} siblings={nodes} index={i} />)}</Fragment>;
}
