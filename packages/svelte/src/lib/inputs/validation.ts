import type { ManaI18nStrings } from "@mana/core";

/** Port of React `useInputValidation`. */
export function validateInput(
  i18n: ManaI18nStrings,
  o: { value: string; minLength?: number | undefined; maxLength?: number | undefined; required?: boolean | undefined; error?: string | undefined },
): { hasError: boolean; errorMessage: string | undefined } {
  let message: string | undefined = o.error;
  if (!message && o.required && o.value.trim().length === 0) message = "Required";
  else if (!message && o.minLength != null && o.value.length > 0 && o.value.length < o.minLength) message = i18n.MINIMUM_LENGTH_ERROR(o.minLength);
  else if (!message && o.maxLength != null && o.value.length > o.maxLength) message = i18n.MAXIMUM_LENGTH_ERROR(o.maxLength);
  return { hasError: Boolean(message), errorMessage: message };
}
