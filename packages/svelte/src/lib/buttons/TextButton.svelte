<script lang="ts">
  /** Port of React `TextButton`. */
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { TextVariant } from "@mana/tokens";
  import Text from "../primitives/Text.svelte";

  interface Props extends Omit<HTMLButtonAttributes, "children"> {
    variant?: "primary" | "secondary" | "critical" | "always-white" | (string & {}) | undefined;
    textVariant?: TextVariant | undefined;
    lineClamp?: number | undefined;
    text?: string | undefined;
    children?: Snippet | undefined;
  }

  let { variant = "primary", textVariant = "body-md/medium", lineClamp = 1, text, type = "button", class: className, children, ...rest }: Props = $props();
</script>

<button {type} data-mana-component="text-button" data-variant={variant} class={className} {...rest}>
  <Text tag="span" variant={textVariant} color="currentColor" {lineClamp}>
    {#if children}{@render children()}{:else}{text}{/if}
  </Text>
</button>
