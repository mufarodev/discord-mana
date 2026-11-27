import { createContext, useContext } from "react";

export interface MarkdownUser { name: string; color?: string }
export interface MarkdownRole { name: string; color?: number }
export interface MarkdownChannel { name: string; kind?: "text" | "voice" | "forum" | "announcement"; locked?: boolean }

export interface MarkdownContextValue {
  users?: Record<string, MarkdownUser>;
  roles?: Record<string, MarkdownRole>;
  channels?: Record<string, MarkdownChannel>;
  emojis?: Record<string, string>;
  formatInline?: boolean;
  noStyleAndInteraction?: boolean;
  onMention?: (kind: "user" | "role" | "channel" | "everyone" | "here", id?: string) => void;
  onLink?: (url: string, event: React.MouseEvent) => void;
}

export const MarkdownCtx = createContext<MarkdownContextValue>({});
export const useMarkdownContext = () => useContext(MarkdownCtx);
export const JumboCtx = createContext(false);
