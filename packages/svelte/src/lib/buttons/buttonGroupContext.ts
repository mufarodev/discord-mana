export const BUTTON_GROUP_CONTEXT = Symbol("mana-button-group");

export interface ButtonGroupContextValue {
  readonly size?: "xs" | "sm" | "md" | undefined;
  readonly fullWidth?: boolean | undefined;
}
