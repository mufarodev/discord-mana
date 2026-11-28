<script module lang="ts">
  export interface StepModalStep {
    id: string;
    title: string;
    subtitle?: string | undefined;
    body?: string | undefined;
    nextLabel?: string | undefined;
    canProceed?: boolean | undefined;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { cx } from "@mana/core";
  import { portal } from "../actions.js";
  import Button from "../buttons/Button.svelte";

  interface Props {
    open?: boolean | undefined;
    steps: readonly StepModalStep[];
    stepIndex?: number | undefined;
    backLabel?: string | undefined;
    finishLabel?: string | undefined;
    contained?: boolean | undefined;
    onclose?: (() => void ) | undefined;
    oncomplete?: (() => void ) | undefined;
    onstepchange?: ((index: number) => void ) | undefined;
    renderStep?: Snippet<[StepModalStep, number]> | undefined;
    class?: string | undefined;
  }

  let {
    open = $bindable(false),
    steps,
    stepIndex = $bindable(0),
    backLabel = "Back",
    finishLabel = "Done",
    contained = false,
    onclose,
    oncomplete,
    onstepchange,
    renderStep,
    class: className = "",
  }: Props = $props();

  let currentIdx = $derived(Math.min(Math.max(0, stepIndex), Math.max(0, steps.length - 1)));
  let step = $derived(steps[currentIdx]);
  let isFirst = $derived(currentIdx === 0);
  let isLast = $derived(currentIdx >= steps.length - 1);

  function close() {
    open = false;
    onclose?.();
  }

  let direction = $state<"forward" | "back">("forward");

  function setStep(idx: number) {
    direction = idx > currentIdx ? "forward" : "back";
    stepIndex = idx;
    onstepchange?.(idx);
  }
</script>

{#snippet modalBody()}
  {#if step}
    <!-- Mirrors Discord mobile's StepModal: full-screen, header back/close + pill indicator, floating primary action. -->
    <div
      data-mana-component="step-modal"
      data-contained={contained ? "true" : undefined}
      role="dialog"
      aria-label={step.title}
      class={cx(className)}
    >
      <div class="mana-step-modal-header">
        <button
          type="button"
          class="mana-nav-header-action"
          aria-label={isFirst ? "Close" : backLabel}
          onclick={() => (isFirst ? close() : setStep(currentIdx - 1))}
        >
          {#if isFirst}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path fill="currentColor" d="M17.3 18.7a1 1 0 0 0 1.4-1.4L13.42 12l5.3-5.3a1 1 0 0 0-1.42-1.4L12 10.58l-5.3-5.3a1 1 0 0 0-1.4 1.42L10.58 12l-5.3 5.3a1 1 0 1 0 1.42 1.4L12 13.42l5.3 5.3Z" />
            </svg>
          {:else}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path fill="currentColor" d="M3.3 11.3a1 1 0 0 0 0 1.4l8 8a1 1 0 1 0 1.4-1.4L6.42 13H20a1 1 0 1 0 0-2H6.41l6.3-6.3a1 1 0 0 0-1.42-1.4l-8 8Z" />
            </svg>
          {/if}
        </button>
        <div
          class="mana-step-indicator"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={currentIdx + 1}
          aria-label="Step {currentIdx + 1} of {steps.length}"
        >
          {#each steps as s, i (s.id)}
            <span class="mana-step-pill" data-active={i === currentIdx ? "true" : undefined}></span>
          {/each}
        </div>
      </div>
      {#key step.id}
        <div class="mana-step-modal-content" data-direction={direction}>
          <h2 class="mana-step-modal-title">{step.title}</h2>
          {#if step.subtitle}<p class="mana-sheet-subtitle">{step.subtitle}</p>{/if}
          {#if renderStep}
            {@render renderStep(step, currentIdx)}
          {:else if step.body}
            <p class="mana-alert-modal-body">{step.body}</p>
          {/if}
        </div>
      {/key}
      <div class="mana-step-modal-floating">
        <Button
          variant="primary"
          fullWidth
          disabled={step.canProceed === false}
          text={step.nextLabel ?? (isLast ? finishLabel : "Next")}
          onclick={() => {
            if (isLast) {
              oncomplete?.();
              close();
            } else {
              setStep(currentIdx + 1);
            }
          }}
        />
      </div>
    </div>
  {/if}
{/snippet}

{#if open && step}
  {#if contained}
    {@render modalBody()}
  {:else}
    <div use:portal>{@render modalBody()}</div>
  {/if}
{/if}
