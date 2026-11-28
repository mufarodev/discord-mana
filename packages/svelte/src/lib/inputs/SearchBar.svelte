<script lang="ts">
  /** Port of React `SearchBar`: a clearable `type="search"` TextInput with a magnifier. */
  import type { ComponentProps } from "svelte";
  import { getManaContext } from "../context.js";
  import { MagnifyingGlassIcon } from "../icons/generated.js";
  import TextInput from "./TextInput.svelte";

  type InputProps = Omit<ComponentProps<typeof TextInput>, "type" | "leading">;
  interface Props extends InputProps {
    onquerychange?: ((query: string) => void) | undefined;
  }

  let {
    value = $bindable(""),
    placeholder,
    clearable = true,
    oninput,
    onquerychange,
    ...rest
  }: Props = $props();

  const { i18n } = $derived(getManaContext());
</script>

<TextInput
  type="search"
  placeholder={placeholder ?? i18n.SEARCH}
  {clearable}
  bind:value
  oninput={(v, e) => {
    oninput?.(v, e);
    onquerychange?.(v);
  }}
  {...rest}
>
  {#snippet leading()}<MagnifyingGlassIcon size="xs" color="icon-muted" />{/snippet}
</TextInput>
