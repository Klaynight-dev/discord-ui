import type { MenuActionItemView, OverflowMenuView } from "@arcscord/discord-ui-core";
import type { KeyboardEvent } from "react";
import { anchorPopover, linkUrl, nextMenuIndex } from "@arcscord/discord-ui-core";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Emoji } from "../content/emoji";
import { defaults, useDisplayOptions } from "../display-context";

/** Action items report their ID; link items navigate without a callback. */
export type OverflowMenuProps = { menu: OverflowMenuView; onItemClick?: ((id: string) => void) | undefined };

export function OverflowMenu({ menu, onItemClick }: OverflowMenuProps) {
  const { labels } = useDisplayOptions();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const label = menu.ariaLabel?.trim() || (labels.overflowMenu ?? defaults.labels.overflowMenu!);

  function enabledItems(): HTMLElement[] {
    return Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)") ?? []);
  }
  useLayoutEffect(() => {
    if (!open || !rootRef.current || !triggerRef.current || !menuRef.current)
      return;
    const release = anchorPopover(rootRef.current, triggerRef.current, menuRef.current, () => setOpen(false));
    (enabledItems()[0] ?? menuRef.current).focus();
    return release;
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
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
          ? <span className="dui-overflow-menu-emoji" aria-hidden="true"><Emoji name={view.emoji.name} image={view.emoji.image} /></span>
          : null}
        <span className="dui-overflow-menu-copy">
          {view.label}
          {view.description
            ? <span className="dui-overflow-menu-description">{view.description}</span>
            : null}
        </span>
        {view.style === "link"
          ? (
              <svg className="dui-overflow-menu-external" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )
          : null}
      </>
    );
    return href
      ? <a key={view.id} role="menuitem" tabIndex={-1} className={className} href={href} target="_blank" rel="noopener noreferrer" onClick={close}>{content}</a>
      : (
          <button
            key={view.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={className}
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
      className="dui-overflow-menu"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="dui-component-button dui-button-secondary dui-overflow-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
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
            <div ref={menuRef} popover="manual" id={id} role="menu" tabIndex={-1} aria-label={label} className="dui-overflow-menu-popover" onKeyDown={keyDown}>
              {menu.groups.map(group => (
                <div key={group.id} role="group" aria-label={group.label} className="dui-overflow-menu-group">
                  {group.label
                    ? <div className="dui-overflow-menu-label" aria-hidden="true">{group.label}</div>
                    : null}
                  {group.items.map(item)}
                </div>
              ))}
            </div>
          )
        : null}
    </div>
  );
}
