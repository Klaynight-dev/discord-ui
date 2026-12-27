import type { MenuActionItemView, OverflowMenuView } from "@arcscord/discord-ui-core";
// Vue rendering adapted from the React adapter; see THIRD_PARTY_NOTICES.
import { anchorPopover, linkUrl, nextMenuIndex } from "@arcscord/discord-ui-core";
import { shallowRef, useId } from "vue";
import { defaults } from "../../display-context";
import { defineRenderer, mountedWatch, state } from "../../rendering";
import { Emoji } from "../content/emoji";

/** Action items report their ID; link items navigate without an event. */
type OverflowMenuPropsInput = { menu: OverflowMenuView; onItemClick?: ((id: string) => void) | undefined };
export type OverflowMenuProps = OverflowMenuPropsInput;
export type OverflowMenuSlots = Record<string, never>;
export const OverflowMenu = defineRenderer<OverflowMenuProps, OverflowMenuPropsInput, OverflowMenuSlots>("OverflowMenu", ["menu", "onItemClick"], [], (input, display) => {
  const id = useId();
  const rootRef = shallowRef<HTMLDivElement | null>(null);
  const triggerRef = shallowRef<HTMLButtonElement | null>(null);
  const menuRef = shallowRef<HTMLDivElement | null>(null);
  const [openState, setOpen] = state<boolean>(false);

  function enabledItems(): HTMLElement[] {
    return Array.from(menuRef.value?.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)") ?? []);
  }
  mountedWatch(() => [openState.value], () => {
    if (!openState.value || !rootRef.value || !triggerRef.value || !menuRef.value)
      return;
    const release = anchorPopover(rootRef.value, triggerRef.value, menuRef.value, () => setOpen(false));
    (enabledItems()[0] ?? menuRef.value).focus();
    return release;
  });

  function close() {
    setOpen(false);
    triggerRef.value?.focus();
  }
  function keyDown(event: KeyboardEvent) {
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
  return () => {
    const { menu, onItemClick } = input(true);
    const open = openState.value;
    const label = menu.ariaLabel?.trim() || (display.labels.overflowMenu ?? defaults.labels.overflowMenu!);
    function item(view: MenuActionItemView) {
      const href = view.style === "link" && !view.disabled
        ? linkUrl(view.url)
        : undefined;
      const className = `dui-overflow-menu-item${view.style === "danger"
        ? " dui-overflow-menu-item-danger"
        : ""}`;
      const content = (
        <>
          {view.emoji
            ? <span class="dui-overflow-menu-emoji" aria-hidden="true"><Emoji name={view.emoji.name} image={view.emoji.image} /></span>
            : null}
          <span class="dui-overflow-menu-copy">
            {view.label}
            {view.description
              ? <span class="dui-overflow-menu-description">{view.description}</span>
              : null}
          </span>
          {view.style === "link"
            ? (
                <svg class="dui-overflow-menu-external" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              )
            : null}
        </>
      );
      return href
        ? <a key={view.id} role="menuitem" tabindex={-1} class={className} href={href} target="_blank" rel="noopener noreferrer" onClick={close}>{content}</a>
        : (
            <button
              key={view.id}
              type="button"
              role="menuitem"
              tabindex={-1}
              class={className}
              disabled={view.disabled || view.style === "link"}
              onClick={() => {
                close();
                onItemClick?.(view.id);
              }}
            >
              {content}
            </button>
          );
    }
    return (
      <div
        ref={rootRef}
        class="dui-overflow-menu"
        onFocusout={(event) => {
          if (event.relatedTarget instanceof Node && !(event.currentTarget as HTMLElement).contains(event.relatedTarget))
            setOpen(false);
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          class="dui-component-button dui-button-secondary dui-overflow-menu-trigger"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen(!open)}
          onKeydown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
            }
          }}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm8 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm8 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
          </svg>
        </button>
        {open
          ? (
              <div ref={menuRef} {...{ popover: "manual" }} id={id} role="menu" tabindex={-1} aria-label={label} class="dui-overflow-menu-popover" onKeydown={keyDown}>
                {menu.groups.map(group => (
                  <div key={group.id} role="group" aria-label={group.label} class="dui-overflow-menu-group">
                    {group.label
                      ? <div class="dui-overflow-menu-label" aria-hidden="true">{group.label}</div>
                      : null}
                    {group.items.map(item)}
                  </div>
                ))}
              </div>
            )
          : null}
      </div>
    );
  };
});
export type OverflowMenuEmits = { "item-click": Parameters<NonNullable<OverflowMenuProps["onItemClick"]>> };
