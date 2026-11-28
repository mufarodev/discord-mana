<script lang="ts">
  import { cx } from "@mana/core";
  import Text from "../primitives/Text.svelte";
  import { PencilIcon } from "../icons/generated.js";

  interface Props {
    name: string;
    subtitle?: string | undefined;
    avatarSrc?: string | undefined;
    avatarFallback?: string | undefined;
    active?: boolean | undefined;
    onclick?: (() => void) | undefined;
    class?: string | undefined;
  }

  let { name, subtitle = "Edit Profiles", avatarSrc, avatarFallback, active = false, onclick, class: className }: Props = $props();
  const initials = $derived((avatarFallback ?? name).slice(0, 2).toUpperCase());
</script>

<button
  type="button"
  class={cx("mana-settings-profile-btn", className)}
  data-active={active ? "true" : undefined}
  {onclick}
>
  <div class="mana-settings-profile-avatar" aria-hidden="true">
    {#if avatarSrc}<img src={avatarSrc} alt="" />{:else}{initials}{/if}
  </div>
  <div class="mana-settings-profile-text">
    <Text variant="heading-sm/semibold" color="text-strong" lineClamp={1}>{name}</Text>
    <div class="mana-settings-profile-sub">
      <Text tag="span" variant="body-xs/medium" color="currentColor" lineClamp={1}>{subtitle}</Text>
      <PencilIcon size="xxs" color="currentColor" />
    </div>
  </div>
</button>
