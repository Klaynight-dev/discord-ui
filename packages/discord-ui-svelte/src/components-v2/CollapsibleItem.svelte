<script module lang="ts">
  import type { Snippet } from "svelte";

  /** expanded is the initial state; each item then toggles locally, without a callback. */
  export type CollapsibleItemProps = { label: string; description?: string | undefined; expanded?: boolean | undefined; children: Snippet };
</script>

<script lang="ts">
  import { untrack } from "svelte";

  const { label, description, expanded = false, children }: CollapsibleItemProps = $props();
  const id = $props.id();
  let open = $state(untrack(() => expanded));
</script>

<div class="dui-collapsible-item">
  <button type="button" class="dui-collapsible-toggle" aria-expanded={open} aria-controls={id} onclick={() => open = !open}>
    <span class="dui-collapsible-heading">
      <span class="dui-collapsible-label">{label}</span>
      {#if description}<span class="dui-collapsible-description">{description}</span>{/if}
    </span>
    <svg class="dui-collapsible-chevron" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>
  <div {id} class="dui-collapsible-content" hidden={!open}>{@render children()}</div>
</div>
