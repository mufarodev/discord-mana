import type { Action } from "svelte/action";
import { type Placement } from "@mana/core";
export interface FocusLockOptions {
    enabled?: boolean;
    restoreFocus?: boolean;
}
export declare const focusLock: Action<HTMLElement, FocusLockOptions | undefined>;
export interface FloatingOptions {
    anchor: HTMLElement | null;
    placement?: Placement;
    spacing?: number;
    matchWidth?: boolean;
}
export declare const floating: Action<HTMLElement, FloatingOptions>;
export declare const portal: Action<HTMLElement, boolean | HTMLElement | undefined>;
