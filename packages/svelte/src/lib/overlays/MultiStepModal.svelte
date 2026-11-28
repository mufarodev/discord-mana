<script lang="ts">
  /** Port of React `MultiStepModal`. */
  import type { Snippet } from "svelte";
  import Modal from "./Modal.svelte";
  import ProgressBar from "./ProgressBar.svelte";
  import Stack from "../primitives/Stack.svelte";
  import TextButton from "../buttons/TextButton.svelte";
  import type { ModalAction } from "./ModalActionBar.svelte";

  export interface MultiStepModalStep {
    title: string;
    subtitle?: string | undefined;
    body: Snippet;
  }

  interface Props {
    open?: boolean | undefined;
    steps: readonly MultiStepModalStep[];
    onfinish?: (() => void) | undefined;
    onclose?: (() => void) | undefined;
    size?: "sm" | "md" | "lg" | "xl" | "xxl" | "dynamic" | undefined;
  }

  let { open = $bindable(false), steps, onfinish, onclose, size }: Props = $props();

  let stepIdx = $state(0);
  const current = $derived(steps[stepIdx]);
  const isLast = $derived(stepIdx === steps.length - 1);
  const progressPct = $derived(((stepIdx + 1) / steps.length) * 100);

  function close() {
    open = false;
    onclose?.();
  }

  function next() {
    if (isLast) {
      onfinish?.();
      close();
    } else {
      stepIdx += 1;
    }
  }

  const actions = $derived<ModalAction[]>(
    stepIdx === 0
      ? [
          { text: "Cancel", variant: "secondary", onclick: close },
          { text: isLast ? "Submit" : "Next", variant: "primary", onclick: next },
        ]
      : [{ text: isLast ? "Submit" : "Next", variant: "primary", onclick: next }],
  );
</script>

{#if current}
  <Modal {open} {size} title={current.title} subtitle={current.subtitle} onclose={close} {actions} actionBarInput={stepIdx > 0 ? back : undefined}>
    <Stack gap={16}>
      {#if stepIdx > 0}
        <div style="max-width: 120px;">
          <ProgressBar value={progressPct} max={100} size="sm" aria-label={`Step ${stepIdx + 1} of ${steps.length}`} />
        </div>
      {/if}
      {@render current.body()}
    </Stack>
  </Modal>
{/if}

{#snippet back()}
  <TextButton text="Back" variant="secondary" onclick={() => (stepIdx -= 1)} />
{/snippet}
