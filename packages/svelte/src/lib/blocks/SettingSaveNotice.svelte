<script lang="ts">
  import { cx } from "@mana/core";
  import Button from "../buttons/Button.svelte";
  import TextButton from "../buttons/TextButton.svelte";
  import Text from "../primitives/Text.svelte";

  interface Props {
    message?: string | undefined;
    errorMessage?: string | undefined;
    submitting?: boolean | undefined;
    disabled?: boolean | undefined;
    saveText?: string | undefined;
    resetText?: string | undefined;
    onSave?: (() => void) | undefined;
    onReset?: (() => void) | undefined;
    emphasized?: boolean | undefined;
    class?: string | undefined;
  }

  let {
    message = "Careful — you have unsaved changes!",
    errorMessage,
    submitting = false,
    disabled = false,
    saveText = "Save Changes",
    resetText = "Reset",
    onSave,
    onReset,
    emphasized = false,
    class: className,
  }: Props = $props();
</script>

<div
  class={cx("mana-settings-save-notice", className)}
  data-emphasized={emphasized ? "true" : undefined}
  role="status"
  aria-live="polite"
>
  <div class="mana-settings-save-flex">
    <Text tag="div" variant="body-md/medium" color="none" class="mana-settings-save-message">
      {errorMessage ?? message}
    </Text>
    <div class="mana-settings-save-actions">
      {#if onReset}
        <TextButton variant={emphasized ? "always-white" : "secondary"} text={resetText} onclick={onReset} disabled={submitting} />
      {/if}
      {#if onSave}
        <Button variant="active" size="sm" text={saveText} loading={submitting} {disabled} onclick={onSave} />
      {/if}
    </div>
  </div>
</div>
