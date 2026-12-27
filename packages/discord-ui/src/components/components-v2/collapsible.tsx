import type { ReactNode } from "react";
import { useId, useState } from "react";

export type CollapsibleProps = { children: ReactNode };

export function Collapsible({ children }: CollapsibleProps) {
  return <div className="dui-collapsible">{children}</div>;
}

/** expanded is the initial state; each item then toggles locally, without a callback. */
export type CollapsibleItemProps = { label: string; description?: string | undefined; expanded?: boolean | undefined; children: ReactNode };

export function CollapsibleItem({ label, description, expanded = false, children }: CollapsibleItemProps) {
  const id = useId();
  const [open, setOpen] = useState(expanded);
  return (
    <div className="dui-collapsible-item">
      <button type="button" className="dui-collapsible-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="dui-collapsible-heading">
          <span className="dui-collapsible-label">{label}</span>
          {description
            ? <span className="dui-collapsible-description">{description}</span>
            : null}
        </span>
        <svg className="dui-collapsible-chevron" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} className="dui-collapsible-content" hidden={!open}>{children}</div>
    </div>
  );
}
