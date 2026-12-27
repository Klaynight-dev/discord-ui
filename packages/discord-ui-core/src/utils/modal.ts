import type { ModalValues, ModalView } from "../model/modal";
import { defaultSelectValues } from "./select-menus";

/** Read what the modal's native fields and select menus currently hold. */
export function collectModalValues(modal: ModalView, data: { getAll: (name: string) => (string | { name: string })[] }, selections: Readonly<Record<string, readonly string[] | undefined>> = {}): ModalValues {
  const entries: [string, string[]][] = [];
  for (const component of modal.components) {
    if (component.kind !== "label")
      continue;
    const field = component.component;
    if (field.kind === "text-input" || field.kind === "checkbox" || field.kind === "radio-group" || field.kind === "checkbox-group") {
      entries.push([
        field.id,
        data.getAll(field.id).map(String),
      ]);
    }
    else if (field.kind === "file-upload") {
      entries.push([
        field.id,
        data.getAll(field.id).flatMap(file => typeof file === "string" || !file.name
          ? []
          : [file.name]),
      ]);
    }
    else {
      entries.push([
        field.id,
        [
          ...selections[field.id] ?? defaultSelectValues(field),
        ],
      ]);
    }
  }
  return Object.fromEntries(entries);
}
