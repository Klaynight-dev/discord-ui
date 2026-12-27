<script module lang="ts">
  import type { OverflowMenuView } from "@arcscord/discord-ui-core";

  /** Action items report their ID; link items navigate without a callback. */
  export type OverflowMenuProps = { menu: OverflowMenuView; onItemClick?: ((id: string) => void) | undefined };
</script>

<script lang="ts">
  import type { MenuActionItemView } from "@arcscord/discord-ui-core";
  import { anchorPopover, defaultDisplayOptions, linkUrl, nextMenuIndex } from "@arcscord/discord-ui-core";
  import Emoji from "../content/Emoji.svelte";
  import { getDisplayOptions } from "../display-context.js";

  const { menu, onItemClick }: OverflowMenuProps = $props();
  const display = getDisplayOptions();
  const id = $props.id();
  let root = $state<HTMLDivElement>();
  let trigger = $state<HTMLButtonElement>();
  let list = $state<HTMLDivElement>();
  let open = $state(false);
  const label = $derived(menu.ariaLabel?.trim() || (display().labels.overflowMenu ?? defaultDisplayOptions.labels.overflowMenu));

  function enabledItems(): HTMLElement[] {
    return Array.from(list?.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)") ?? []);
  }

  $effect(() => {
    if (!open || !root || !trigger || !list)
      return;
    const release = anchorPopover(root, trigger, list, () => open = false);
    (enabledItems()[0] ?? list).focus();
    return release;
  });

  function close(): void {
    open = false;
    trigger?.focus();
  }

  function keyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    const items = enabledItems();
    const next = nextMenuIndex(event.key, items.indexOf(document.activeElement as HTMLElement), items.length);
    if (next !== undefined) {
      event.preventDefault();
      items[next]?.focus();
    }
  }
</script>

{#snippet content(view: MenuActionItemView)}
  {#if view.emoji}<span class="dui-overflow-menu-emoji" aria-hidden="true"><Emoji name={view.emoji.name} image={view.emoji.image} /></span>{/if}
  <span class="dui-overflow-menu-copy">{view.label}{#if view.description}<span class="dui-overflow-menu-description">{view.description}</span>{/if}</span>
  {#if view.style === "link"}
    <svg class="dui-overflow-menu-external" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  {/if}
{/snippet}

<div bind:this={root} class="dui-overflow-menu" onfocusout={(event) => {
  if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
    open = false;
}}>
  <button bind:this={trigger} type="button" class="dui-component-button dui-button-secondary dui-overflow-menu-trigger" aria-label={label} aria-haspopup="menu"
          aria-expanded={open} aria-controls={open ? id : undefined} onclick={() => open = !open} onkeydown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              open = true;
            }
          }}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm8 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm8 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
    </svg>
  </button>
  {#if open}
    <div bind:this={list} popover="manual" {id} role="menu" tabindex={-1} aria-label={label} class="dui-overflow-menu-popover" onkeydown={keyDown}>
      {#each menu.groups as group (group.id)}
        <div role="group" aria-label={group.label} class="dui-overflow-menu-group">
          {#if group.label}<div class="dui-overflow-menu-label" aria-hidden="true">{group.label}</div>{/if}
          {#each group.items as view (view.id)}
            {@const href = view.style === "link" && !view.disabled
              ? linkUrl(view.url)
              : undefined}
            {#if href}
              <a role="menuitem" tabindex={-1} class="dui-overflow-menu-item" {href} target="_blank" rel="noopener noreferrer" onclick={close}>{@render content(view)}</a>
            {:else}
              <button type="button" role="menuitem" tabindex={-1} class={["dui-overflow-menu-item", view.style === "danger" && "dui-overflow-menu-item-danger"]}
                      disabled={view.disabled || view.style === "link"} onclick={() => {
                        close();
                        onItemClick?.(view.id);
                      }}>{@render content(view)}</button>
            {/if}
          {/each}
        </div>
      {/each}
    </div>
  {/if}
</div>
