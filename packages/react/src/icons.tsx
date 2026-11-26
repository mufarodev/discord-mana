/* Auto-generated from Discord Canary SVG icon chunks — do not hand-edit */
import React from "react";
import { resolveColorCss } from "@mana/tokens";

export type ManaIconSize = "xxs" | "xs" | "sm" | "md" | "lg" | "custom";
export const ICON_SIZES: Record<Exclude<ManaIconSize, "custom">, number> = {
  xxs: 12,
  xs: 16,
  sm: 18,
  md: 24,
  lg: 32,
};

export interface ManaIconProps extends React.SVGProps<SVGSVGElement> {
  size?: ManaIconSize;
  color?: string;
}

function resolveDim(size: ManaIconSize = "md", explicit?: number | string): number | string {
  if (size === "custom" && explicit != null) return explicit;
  return size === "custom" ? 24 : ICON_SIZES[size];
}

export function CheckmarkSmallBoldIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M19.06 6.94a1.5 1.5 0 0 1 0 2.12l-8 8a1.5 1.5 0 0 1-2.12 0l-4-4a1.5 1.5 0 0 1 2.12-2.12L10 13.88l6.94-6.94a1.5 1.5 0 0 1 2.12 0Z" />
    </svg>
  );
}

export function CheckmarkLargeBoldIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M22.06 4.94a1.5 1.5 0 0 1 0 2.12l-12 12a1.5 1.5 0 0 1-2.12 0l-6-6a1.5 1.5 0 0 1 2.12-2.12L9 15.88 19.94 4.94a1.5 1.5 0 0 1 2.12 0Z" />
    </svg>
  );
}

export function XSmallIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" />
    </svg>
  );
}

export function XLargeIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M19.3 20.7a1 1 0 0 0 1.4-1.4L13.42 12l7.3-7.3a1 1 0 0 0-1.42-1.4L12 10.58l-7.3-7.3a1 1 0 0 0-1.4 1.42L10.58 12l-7.3 7.3a1 1 0 1 0 1.42 1.4L12 13.42l7.3 7.3Z" />
    </svg>
  );
}

export function CircleXIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm4.7-15.7a1 1 0 0 0-1.4 0L12 10.58l-3.3-3.3a1 1 0 0 0-1.4 1.42L10.58 12l-3.3 3.3a1 1 0 1 0 1.42 1.4L12 13.42l3.3 3.3a1 1 0 0 0 1.4-1.42L13.42 12l3.3-3.3a1 1 0 0 0 0-1.4Z" />
    </svg>
  );
}

export function ChevronLargeDownIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M3.3 8.3a1 1 0 0 1 1.4 0l7.3 7.29 7.3-7.3a1 1 0 1 1 1.4 1.42l-8 8a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1 0-1.42Z" />
    </svg>
  );
}

export function ChevronSmallDownIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z" />
    </svg>
  );
}

export function ChevronSmallUpIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M5.3 14.7a1 1 0 0 0 1.4 0L12 9.42l5.3 5.3a1 1 0 0 0 1.4-1.42l-6-6a1 1 0 0 0-1.4 0l-6 6a1 1 0 0 0 0 1.42Z" />
    </svg>
  );
}

export function ChevronSmallLeftIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M14.7 5.3a1 1 0 0 1 0 1.4L9.42 12l5.3 5.3a1 1 0 0 1-1.42 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.42 0Z" />
    </svg>
  );
}

export function ChevronSmallRightIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M9.3 5.3a1 1 0 0 0 0 1.4l5.29 5.3-5.3 5.3a1 1 0 1 0 1.42 1.4l6-6a1 1 0 0 0 0-1.4l-6-6a1 1 0 0 0-1.42 0Z" />
    </svg>
  );
}

export function MagnifyingGlassIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M15.62 17.03a9 9 0 1 1 1.41-1.41l4.68 4.67a1 1 0 0 1-1.42 1.42l-4.67-4.68ZM17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
    </svg>
  );
}

export function CalendarIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M7 1a1 1 0 0 1 1 1v.75c0 .14.11.25.25.25h7.5c.14 0 .25-.11.25-.25V2a1 1 0 1 1 2 0v.75c0 .14.11.25.25.25H19a3 3 0 0 1 3 3 1 1 0 0 1-1 1H3a1 1 0 0 1-1-1 3 3 0 0 1 3-3h.75c.14 0 .25-.11.25-.25V2a1 1 0 0 1 1-1Z" />
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M2 10a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9Zm3.5 2a.5.5 0 0 0-.5.5v3c0 .28.22.5.5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3Z" />
    </svg>
  );
}

export function EyeIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M15.56 11.77c.2-.1.44.02.44.23a4 4 0 1 1-4-4c.21 0 .33.25.23.44a2.5 2.5 0 0 0 3.32 3.32Z" />
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M22.89 11.7c.07.2.07.4 0 .6C22.27 13.9 19.1 21 12 21c-7.11 0-10.27-7.11-10.89-8.7a.83.83 0 0 1 0-.6C1.73 10.1 4.9 3 12 3c7.11 0 10.27 7.11 10.89 8.7Zm-4.5-3.62A15.11 15.11 0 0 1 20.85 12c-.38.88-1.18 2.47-2.46 3.92C16.87 17.62 14.8 19 12 19c-2.8 0-4.87-1.38-6.39-3.08A15.11 15.11 0 0 1 3.15 12c.38-.88 1.18-2.47 2.46-3.92C7.13 6.38 9.2 5 12 5c2.8 0 4.87 1.38 6.39 3.08Z" />
    </svg>
  );
}

export function EyeSlashIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M1.3 21.3a1 1 0 1 0 1.4 1.4l20-20a1 1 0 0 0-1.4-1.4l-20 20ZM3.16 16.05c.18.24.53.26.74.05l.72-.72c.18-.18.2-.45.05-.66a15.7 15.7 0 0 1-1.43-2.52.48.48 0 0 1 0-.4c.4-.9 1.18-2.37 2.37-3.72C7.13 6.38 9.2 5 12 5c.82 0 1.58.12 2.28.33.18.05.38 0 .52-.13l.8-.8c.25-.25.18-.67-.15-.79A9.79 9.79 0 0 0 12 3C4.89 3 1.73 10.11 1.11 11.7a.83.83 0 0 0 0 .6c.25.64.9 2.15 2.05 3.75Z" />
      <path fill={fill} d="M8.18 10.81c-.13.43.36.65.67.34l2.3-2.3c.31-.31.09-.8-.34-.67a4 4 0 0 0-2.63 2.63ZM12.85 15.15c-.31.31-.09.8.34.67a4.01 4.01 0 0 0 2.63-2.63c.13-.43-.36-.65-.67-.34l-2.3 2.3Z" />
      <path fill={fill} d="M9.72 18.67a.52.52 0 0 0-.52.13l-.8.8c-.25.25-.18.67.15.79 1.03.38 2.18.61 3.45.61 7.11 0 10.27-7.11 10.89-8.7a.83.83 0 0 0 0-.6c-.25-.64-.9-2.15-2.05-3.75a.49.49 0 0 0-.74-.05l-.72.72a.51.51 0 0 0-.05.66 15.7 15.7 0 0 1 1.43 2.52c.06.13.06.27 0 .4-.4.9-1.18 2.37-2.37 3.72C16.87 17.62 14.8 19 12 19c-.82 0-1.58-.12-2.28-.33Z" />
    </svg>
  );
}

export function PlusSmallIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M13 6a1 1 0 1 0-2 0v5H6a1 1 0 1 0 0 2h5v5a1 1 0 1 0 2 0v-5h5a1 1 0 1 0 0-2h-5V6Z" />
    </svg>
  );
}

export function MinusIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M22 12a1 1 0 0 1-1 1H3a1 1 0 1 1 0-2h18a1 1 0 0 1 1 1Z" />
    </svg>
  );
}

export function SettingsIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M10.56 1.1c-.46.05-.7.53-.64.98.18 1.16-.19 2.2-.98 2.53-.8.33-1.79-.15-2.49-1.1-.27-.36-.78-.52-1.14-.24-.77.59-1.45 1.27-2.04 2.04-.28.36-.12.87.24 1.14.96.7 1.43 1.7 1.1 2.49-.33.8-1.37 1.16-2.53.98-.45-.07-.93.18-.99.64a11.1 11.1 0 0 0 0 2.88c.06.46.54.7.99.64 1.16-.18 2.2.19 2.53.98.33.8-.14 1.79-1.1 2.49-.36.27-.52.78-.24 1.14.59.77 1.27 1.45 2.04 2.04.36.28.87.12 1.14-.24.7-.95 1.7-1.43 2.49-1.1.8.33 1.16 1.37.98 2.53-.07.45.18.93.64.99a11.1 11.1 0 0 0 2.88 0c.46-.06.7-.54.64-.99-.18-1.16.19-2.2.98-2.53.8-.33 1.79.14 2.49 1.1.27.36.78.52 1.14.24.77-.59 1.45-1.27 2.04-2.04.28-.36.12-.87-.24-1.14-.96-.7-1.43-1.7-1.1-2.49.33-.8 1.37-1.16 2.53-.98.45.07.93-.18.99-.64a11.1 11.1 0 0 0 0-2.88c-.06-.46-.54-.7-.99-.64-1.16.18-2.2-.19-2.53-.98-.33-.8.14-1.79 1.1-2.49.36-.27.52-.78.24-1.14a11.07 11.07 0 0 0-2.04-2.04c-.36-.28-.87-.12-1.14.24-.7.96-1.7 1.43-2.49 1.1-.8-.33-1.16-1.37-.98-2.53.07-.45-.18-.93-.64-.99a11.1 11.1 0 0 0-2.88 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
    </svg>
  );
}

export function MicrophoneIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M12 2a4 4 0 0 0-4 4v4a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4Z" />
      <path fill={fill} d="M6 10a1 1 0 0 0-2 0 8 8 0 0 0 7 7.94V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.06A8 8 0 0 0 20 10a1 1 0 1 0-2 0 6 6 0 0 1-12 0Z" />
    </svg>
  );
}

export function MicrophoneSlashIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="m2.7 22.7 20-20a1 1 0 0 0-1.4-1.4l-20 20a1 1 0 1 0 1.4 1.4ZM10.8 17.32c-.21.21-.1.58.2.62V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.06A8 8 0 0 0 20 10a1 1 0 0 0-2 0c0 1.45-.52 2.79-1.38 3.83l-.02.02A5.99 5.99 0 0 1 12.32 16a.52.52 0 0 0-.34.15l-1.18 1.18ZM15.36 4.52c.15-.15.19-.38.08-.56A4 4 0 0 0 8 6v4c0 .3.03.58.1.86.07.34.49.43.74.18l6.52-6.52ZM5.06 13.98c.16.28.53.31.75.09l.75-.75c.16-.16.19-.4.08-.61A5.97 5.97 0 0 1 6 10a1 1 0 0 0-2 0c0 1.45.39 2.81 1.06 3.98Z" />
    </svg>
  );
}

export function VoiceNormalIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z" />
      <path fill={fill} d="M15.16 16.51c-.57.28-1.16-.2-1.16-.83v-.14c0-.43.28-.8.63-1.02a3 3 0 0 0 0-5.04c-.35-.23-.63-.6-.63-1.02v-.14c0-.63.59-1.1 1.16-.83a5 5 0 0 1 0 9.02Z" />
    </svg>
  );
}

export function CircleCheckIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm5.7-13.3a1 1 0 0 0-1.4-1.4L10 14.58l-2.3-2.3a1 1 0 0 0-1.4 1.42l3 3a1 1 0 0 0 1.4 0l7-7Z" />
    </svg>
  );
}

export function CircleErrorIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm1.44-15.94L13.06 14a1.06 1.06 0 0 1-2.12 0l-.38-6.94a1 1 0 0 1 1-1.06h.88a1 1 0 0 1 1 1.06Zm-.19 10.69a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z" />
    </svg>
  );
}

export function CircleInformationIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M23 12a11 11 0 1 1-22 0 11 11 0 0 1 22 0Zm-9.5-4.75a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm-.77 3.96a1 1 0 1 0-1.96-.42l-1.04 4.86a2.77 2.77 0 0 0 4.31 2.83l.24-.17a1 1 0 1 0-1.16-1.62l-.24.17a.77.77 0 0 1-1.2-.79l1.05-4.86Z" />
    </svg>
  );
}

export function StarIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M10.81 2.86c.38-1.15 2-1.15 2.38 0l1.89 5.83h6.12c1.2 0 1.71 1.54.73 2.25l-4.95 3.6 1.9 5.82a1.25 1.25 0 0 1-1.93 1.4L12 18.16l-4.95 3.6c-.98.7-2.3-.25-1.92-1.4l1.89-5.82-4.95-3.6a1.25 1.25 0 0 1 .73-2.25h6.12l1.9-5.83Z" />
    </svg>
  );
}

export function BellIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M9.7 2.89c.18-.07.32-.24.37-.43a2 2 0 0 1 3.86 0c.05.2.19.36.38.43A7 7 0 0 1 19 9.5v2.09c0 .12.05.24.13.33l1.1 1.22a3 3 0 0 1 .77 2.01v.28c0 .67-.34 1.29-.95 1.56-1.31.6-4 1.51-8.05 1.51-4.05 0-6.74-.91-8.05-1.5-.61-.28-.95-.9-.95-1.57v-.28a3 3 0 0 1 .77-2l1.1-1.23a.5.5 0 0 0 .13-.33V9.5a7 7 0 0 1 4.7-6.61ZM9.18 19.84A.16.16 0 0 0 9 20a3 3 0 1 0 6 0c0-.1-.09-.17-.18-.16a24.86 24.86 0 0 1-5.64 0Z" />
    </svg>
  );
}

export function TrashIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M14.25 1c.41 0 .75.34.75.75V3h5.25c.41 0 .75.34.75.75v.5c0 .41-.34.75-.75.75H3.75A.75.75 0 0 1 3 4.25v-.5c0-.41.34-.75.75-.75H9V1.75c0-.41.34-.75.75-.75h4.5Z" />
      <path fill={fill} fillRule="evenodd" clipRule="evenodd" d="M5.06 7a1 1 0 0 0-1 1.06l.76 12.13a3 3 0 0 0 3 2.81h8.36a3 3 0 0 0 3-2.81l.75-12.13a1 1 0 0 0-1-1.06H5.07ZM11 12a1 1 0 1 0-2 0v6a1 1 0 1 0 2 0v-6Zm3-1a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

export function CopyIcon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
  const w = resolveDim(size, width);
  const h = resolveDim(size, height);
  const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
      <path fill={fill} d="M3 16a1 1 0 0 1-1-1v-5a8 8 0 0 1 8-8h5a1 1 0 0 1 1 1v.5a.5.5 0 0 1-.5.5H10a6 6 0 0 0-6 6v5.5a.5.5 0 0 1-.5.5H3Z" />
      <path fill={fill} d="M6 18a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-4h-3a5 5 0 0 1-5-5V6h-4a4 4 0 0 0-4 4v8Z" />
      <path fill={fill} d="M21.73 12a3 3 0 0 0-.6-.88l-4.25-4.24a3 3 0 0 0-.88-.61V9a3 3 0 0 0 3 3h2.73Z" />
    </svg>
  );
}

/* ===== Ported from official @discord/mana icons (24px, fill-based) ===== */
function makeIcon(paths: string[], evenOdd = false) {
  return function Icon({ size = "md", width, height, color = "currentColor", ...rest }: ManaIconProps) {
    const fill = color === "currentColor" ? "currentColor" : resolveColorCss(color);
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width={resolveDim(size, width)} height={resolveDim(size, height)} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...rest}>
        {paths.map((d, i) => (
          <path key={i} fill={fill} d={d} {...(evenOdd ? { fillRule: "evenodd", clipRule: "evenodd" } : {})} />
        ))}
      </svg>
    );
  };
}
export const ArrowLeftIcon = makeIcon(['M3.3 11.3a1 1 0 0 0 0 1.4l8 8a1 1 0 1 0 1.4-1.4L6.42 13H20a1 1 0 1 0 0-2H6.41l6.3-6.3a1 1 0 0 0-1.42-1.4l-8 8Z']);
export const ArrowRightIcon = makeIcon(['M20.7 12.7a1 1 0 0 0 0-1.4l-8-8a1 1 0 1 0-1.4 1.4l6.29 6.3H4a1 1 0 1 0 0 2h13.59l-6.3 6.3a1 1 0 0 0 1.42 1.4l8-8Z']);
export const CircleWarningIcon = makeIcon(['M12 23a11 11 0 1 0 0-22 11 11 0 0 0 0 22Zm1.44-15.94L13.06 14a1.06 1.06 0 0 1-2.12 0l-.38-6.94a1 1 0 0 1 1-1.06h.88a1 1 0 0 1 1 1.06Zm-.19 10.69a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z'], true);
export const ExternalLinkIcon = makeIcon(['M7 4a1 1 0 0 0 0 2h9.59L4.29 18.3a1 1 0 1 0 1.42 1.4L18 7.42V17a1 1 0 1 0 2 0V5a1 1 0 0 0-1-1H7Z']);
export const UsersIcon = makeIcon(['M14.5 8a3 3 0 1 0-2.7-4.3c-.2.4.06.86.44 1.12a5 5 0 0 1 2.14 3.08c.01.06.06.1.12.1ZM18.44 17.27c.15.43.54.73 1 .73h1.06c.83 0 1.5-.67 1.5-1.5a7.5 7.5 0 0 0-6.5-7.43c-.55-.08-.99.38-1.1.92-.06.3-.15.6-.26.87-.23.58-.05 1.3.47 1.63a9.53 9.53 0 0 1 3.83 4.78ZM12.5 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM2 20.5a7.5 7.5 0 0 1 15 0c0 .83-.67 1.5-1.5 1.5a.2.2 0 0 1-.2-.16c-.2-.96-.56-1.87-.88-2.54-.1-.23-.42-.15-.42.1v2.1a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2.1c0-.25-.31-.33-.42-.1-.32.67-.67 1.58-.88 2.54a.2.2 0 0 1-.2.16A1.5 1.5 0 0 1 2 20.5Z']);
