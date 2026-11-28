export const ComponentType = { ActionRow: 1, Button: 2, StringSelect: 3, TextInput: 4, UserSelect: 5, RoleSelect: 6, MentionableSelect: 7, ChannelSelect: 8, Section: 9, TextDisplay: 10, Thumbnail: 11, MediaGallery: 12, File: 13, Separator: 14, Container: 17 } as const;
export const ButtonStyle = { Primary: 1, Secondary: 2, Success: 3, Danger: 4, Link: 5, Premium: 6 } as const;

export interface ApiMedia {
  url: string;
  proxy_url?: string | undefined;
  width?: number | null | undefined;
  height?: number | null | undefined;
  content_type?: string | undefined;
  description?: string | undefined;
}

export type ApiComponent =
  | { type: 1; components: ApiComponent[] }
  | { type: 2; style: number; label?: string | undefined; emoji?: { name: string; id?: string | undefined } | undefined; url?: string | undefined; disabled?: boolean | undefined; custom_id?: string | undefined; sku_id?: string | undefined }
  | { type: 3 | 5 | 6 | 7 | 8; placeholder?: string | undefined; disabled?: boolean | undefined; options?: { label: string; value: string; description?: string | undefined; default?: boolean | undefined }[] | undefined; min_values?: number | undefined; max_values?: number | undefined; custom_id?: string | undefined }
  | { type: 9; components: ApiComponent[]; accessory: ApiComponent }
  | { type: 10; content: string }
  | { type: 11; media: ApiMedia; description?: string | null | undefined; spoiler?: boolean | undefined }
  | { type: 12; items: { media: ApiMedia; description?: string | null | undefined; spoiler?: boolean | undefined }[] }
  | { type: 13; file: ApiMedia; name?: string | undefined; size?: number | undefined; spoiler?: boolean | undefined }
  | { type: 14; divider?: boolean | undefined; spacing?: 1 | 2 | undefined }
  | { type: 17; components: ApiComponent[]; accent_color?: number | null | undefined; spoiler?: boolean | undefined };

const V2_TYPES = new Set<number>([9, 10, 11, 12, 13, 14, 17]);
export const isComponentsV2 = (components: ApiComponent[]): boolean => components.some((c) => V2_TYPES.has(c.type));
