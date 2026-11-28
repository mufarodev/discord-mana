import { getContext } from "svelte";

export interface FieldContextValue {
  readonly labelId?: string | undefined;
  readonly controlId: string;
  readonly describedById?: string | undefined;
  readonly errorMessageId?: string | undefined;
  readonly helperTextId?: string | undefined;
  readonly descriptionId?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly required?: boolean | undefined;
  readonly hasError?: boolean | undefined;
}

export const FIELD_CONTEXT = Symbol("mana-field");

/** The nearest `Field`'s ids/state, or `undefined` outside a Field. */
export function getFieldContext(): FieldContextValue | undefined {
  return getContext<FieldContextValue | undefined>(FIELD_CONTEXT);
}

/** Props every form control accepts and forwards to `Field` (React `FieldProps`). */
export interface FieldProps {
  id?: string | undefined;
  label?: string | undefined;
  hideLabel?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  description?: string | undefined;
  helperText?: string | undefined;
  errorMessage?: string | undefined;
  successMessage?: string | undefined;
  layout?: "vertical" | "horizontal" | "horizontal-responsive" | undefined;
  layoutConfig?: { horizontalControlColumnWidth?: string } | undefined;
  badge?: string | undefined;
  interactiveLabel?: boolean | undefined;
  auxiliaryContentPosition?: "under-control" | "under-label" | undefined;
}
