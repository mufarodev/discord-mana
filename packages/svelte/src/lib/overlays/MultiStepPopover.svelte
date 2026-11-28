<script lang="ts">
  /** Port of React `MultiStepPopover`. */
  import type { ComponentProps, Snippet } from "svelte";
  import Button from "../buttons/Button.svelte";
  import Text from "../primitives/Text.svelte";
  import Popover from "./Popover.svelte";

  interface Props extends Omit<ComponentProps<typeof Popover>, "title" | "body" | "actions" | "footer" | "children"> {
    steps: readonly { title: string; body: string }[];
    trigger?: ComponentProps<typeof Popover>["trigger"];
    children?: Snippet | undefined;
  }

  let { steps, gradient = "purple", badge = "new", open = $bindable(false), ...rest }: Props = $props();

  let idx = $state(0);
  const step = $derived(steps[idx]);
  const isLast = $derived(idx === steps.length - 1);
</script>

{#if step}
  <Popover bind:open title={step.title} body={step.body} {gradient} {badge} {...rest}>
    {#snippet footer()}
      <div class="mana-popover-multistep-actions">
        <Text tag="span" variant="body-xs/normal" color="text-muted" class="mana-popover-multistep-indicator">{idx + 1} of {steps.length}</Text>
        <Button size="sm" variant="primary" text={isLast ? "Submit" : "Next"} onclick={() => (idx = isLast ? 0 : idx + 1)} />
      </div>
    {/snippet}
  </Popover>
{/if}
