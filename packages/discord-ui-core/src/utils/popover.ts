type Rect = { left: number; top: number; bottom: number };
type Size = { width: number; height: number };
// Structural DOM contracts keep Core declarations usable without the DOM library.
type PopoverRoot = { contains: (node: any) => boolean };
type PopoverAnchor = { getBoundingClientRect: () => Rect };
type PopoverElement = { getBoundingClientRect: () => Size; showPopover?: () => void; style: { left: string; top: string } };

/** Place a popover below its anchor, or above when it only fits better there, inside the viewport. */
export function popoverPosition(anchor: Rect, popover: Size, viewport: Size, gap = 8): { left: number; top: number } {
  const below = viewport.height - anchor.bottom - gap;
  const above = anchor.top - gap;
  const top = below < popover.height && above > below
    ? anchor.top - gap - popover.height
    : anchor.bottom + gap;
  return {
    left: Math.max(gap, Math.min(anchor.left, viewport.width - popover.width - gap)),
    top: Math.max(gap, Math.min(top, viewport.height - popover.height - gap)),
  };
}

/** Next focused item for a vertical menu key, or undefined for other keys. */
export function nextMenuIndex(key: string, index: number, count: number): number | undefined {
  if (count === 0)
    return undefined;
  switch (key) {
    case "ArrowDown": return (index + 1) % count;
    case "ArrowUp": return index <= 0
      ? count - 1
      : index - 1;
    case "Home": return 0;
    case "End": return count - 1;
    default: return undefined;
  }
}

/**
 * Show a mounted top-layer popover, keep it next to its anchor and report outside presses.
 * The returned function removes every listener.
 */
export function anchorPopover(root: PopoverRoot, anchor: PopoverAnchor, popover: PopoverElement, onDismiss: () => void): () => void {
  function position(): void {
    const { width, height } = popover.getBoundingClientRect();
    const { left, top } = popoverPosition(anchor.getBoundingClientRect(), { width, height }, { width: window.innerWidth, height: window.innerHeight });
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }
  function scroll(event: Event): void {
    if ((event.target as unknown) !== popover)
      position();
  }
  function press(event: PointerEvent): void {
    if (event.target instanceof Node && !root.contains(event.target))
      onDismiss();
  }
  popover.showPopover?.();
  position();
  window.addEventListener("resize", position);
  window.addEventListener("scroll", scroll, true);
  document.addEventListener("pointerdown", press);
  return () => {
    window.removeEventListener("resize", position);
    window.removeEventListener("scroll", scroll, true);
    document.removeEventListener("pointerdown", press);
  };
}
