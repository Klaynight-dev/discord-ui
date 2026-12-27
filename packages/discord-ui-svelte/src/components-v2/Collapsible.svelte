<script module lang="ts">
  import type { Snippet } from "svelte";

  export type CollapsibleProps = { children: Snippet };
</script>

<script lang="ts">
  const { children }: CollapsibleProps = $props();
</script>

<div class="dui-collapsible">{@render children()}</div>
