// Vue rendering adapted from the React adapter; see THIRD_PARTY_NOTICES.
import type { VNodeChild } from "vue";
import { useId } from "vue";
import { defineRenderer, state } from "../../rendering";

type CollapsiblePropsInput = { children: VNodeChild };
export type CollapsibleProps = Omit<CollapsiblePropsInput, "children">;
export type CollapsibleSlots = { default?: () => VNodeChild };
export const Collapsible = defineRenderer<CollapsibleProps, CollapsiblePropsInput, CollapsibleSlots>("Collapsible", [], ["children"], (input, _display) => {
  return () => {
    const { children } = input(true);

    return <div class="dui-collapsible">{children}</div>;
  };
});
export type CollapsibleEmits = Record<string, never>;
/** expanded is the initial state; each item then toggles locally, without an event. */
type CollapsibleItemPropsInput = {
  label: string;
  description?: string | undefined;
  expanded?: boolean | undefined;
  children: VNodeChild;
};
export type CollapsibleItemProps = Omit<CollapsibleItemPropsInput, "children">;
export type CollapsibleItemSlots = { default?: () => VNodeChild };
export const CollapsibleItem = defineRenderer<CollapsibleItemProps, CollapsibleItemPropsInput, CollapsibleItemSlots>("CollapsibleItem", ["label", "description", "expanded"], ["children"], (input, _display) => {
  const id = useId();
  const [openState, setOpen] = state<boolean>(input().expanded ?? false);
  return () => {
    const { label, description, children } = input(true);
    const open = openState.value;
    return (
      <div class="dui-collapsible-item">
        <button type="button" class="dui-collapsible-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span class="dui-collapsible-heading">
            <span class="dui-collapsible-label">{label}</span>
            {description
              ? <span class="dui-collapsible-description">{description}</span>
              : null}
          </span>
          <svg class="dui-collapsible-chevron" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div id={id} class="dui-collapsible-content" hidden={!open}>{children}</div>
      </div>
    );
  };
});
export type CollapsibleItemEmits = Record<string, never>;
