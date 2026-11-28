import { getContext, setContext } from "svelte";

export interface MarkdownUser { name: string; color?: string | undefined }
export interface MarkdownRole { name: string; color?: number | undefined }
export interface MarkdownChannel { name: string; kind?: "text" | "voice" | "forum" | "announcement" | undefined; locked?: boolean | undefined }

export interface MarkdownContextValue {
  users?: Record<string, MarkdownUser> | undefined;
  roles?: Record<string, MarkdownRole> | undefined;
  channels?: Record<string, MarkdownChannel> | undefined;
  emojis?: Record<string, string> | undefined;
  formatInline?: boolean | undefined;
  noStyleAndInteraction?: boolean | undefined;
  onMention?: ((kind: "user" | "role" | "channel" | "everyone" | "here", id?: string) => void) | undefined;
  onLink?: ((url: string, event: MouseEvent) => void) | undefined;
}

export interface MarkdownScope {
  readonly ctx: MarkdownContextValue;
  readonly jumbo: boolean;
  readonly revealed: ReadonlySet<number>;
  reveal(id: number): void;
}

const KEY = Symbol("mana-markdown");

export function setMarkdownScope(scope: MarkdownScope): void {
  setContext(KEY, scope);
}

export function getMarkdownScope(): MarkdownScope | undefined {
  return getContext<MarkdownScope | undefined>(KEY);
}
