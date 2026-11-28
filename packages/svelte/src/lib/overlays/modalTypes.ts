import type { Snippet } from "svelte";
import type { ModalGraphic } from "./ModalHeader.svelte";
import type { ModalAction } from "./ModalActionBar.svelte";

export interface ModalProps {
  open?: boolean | undefined;
  size?: "sm" | "md" | "lg" | "xl" | "xxl" | "dynamic" | undefined;
  title?: string | undefined;
  subtitle?: string | undefined;
  /** Plain-text body (React wraps string children in body-md Text). */
  body?: string | undefined;
  dismissable?: boolean | undefined;
  paddingSize?: "sm" | "md" | "lg" | undefined;
  role?: "dialog" | "alertdialog" | undefined;
  animationVariant?: "default" | "subtle" | undefined;
  portal?: boolean | undefined;
  badge?: string | undefined;
  badgePosition?: "top" | "end" | undefined;
  graphic?: ModalGraphic | undefined;
  gradientColor?: string | undefined;
  alignCenter?: boolean | undefined;
  titleTextVariant?: "heading-lg/semibold" | "heading-xl/semibold" | undefined;
  "aria-label"?: string | undefined;
  class?: string | undefined;
  onclose?: (() => void) | undefined;
  /** Buttons rendered in the action bar (React `actions`). */
  actions?: readonly ModalAction[] | undefined;
  /** Leading content of the action bar (React `actionBarInput`). */
  actionBarInput?: Snippet | undefined;
  notice?: Snippet | undefined;
  input?: Snippet | undefined;
  preview?: Snippet | undefined;
  headerLeading?: Snippet | undefined;
  headerTrailing?: Snippet | undefined;
  children?: Snippet | undefined;
  /** Custom action bar content (replaces `actions`). */
  footer?: Snippet | undefined;
}
