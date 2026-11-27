import type { Snippet } from "svelte";
export interface SettingsItemDef {
    id: string;
    label: string;
    content?: string;
}
export interface SettingsSectionDef {
    id: string;
    label?: string;
    items: readonly SettingsItemDef[];
}
interface Props {
    open?: boolean;
    inline?: boolean;
    sections: readonly SettingsSectionDef[];
    activeId?: string;
    searchable?: boolean;
    unsaved?: boolean;
    "aria-label"?: string;
    class?: string;
    onclose?: () => void;
    onsectionchange?: (id: string, item: SettingsItemDef) => void;
    onsave?: () => void;
    onreset?: () => void;
    panel?: Snippet<[SettingsItemDef]>;
}
declare const SettingsModal: import("svelte").Component<Props, {}, "open" | "activeId">;
type SettingsModal = ReturnType<typeof SettingsModal>;
export default SettingsModal;
