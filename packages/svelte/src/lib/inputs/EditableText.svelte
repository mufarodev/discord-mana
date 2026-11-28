<script lang="ts">
  /** Port of React `EditableText`: a small inline TextInput. */
  import TextInput from "./TextInput.svelte";

  interface Props {
    value: string;
    placeholder?: string | undefined;
    disabled?: boolean | undefined;
    onchange?: ((value: string) => void) | undefined;
  }

  let { value = $bindable(""), placeholder, disabled, onchange }: Props = $props();
</script>

<TextInput bind:value {placeholder} {disabled} size="sm" oninput={(v) => onchange?.(v)} />
