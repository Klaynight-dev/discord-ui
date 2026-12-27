import type { LabelView, ModalHandlers, ModalView } from "@arcscord/discord-ui-core";
import type { VNodeChild } from "vue";
import { collectModalValues } from "@arcscord/discord-ui-core";
import { useId } from "vue";
import { defineRenderer } from "../../rendering";
import { TextDisplay } from "./primitives";
import { SelectMenu } from "./select-menu";

type ModalPropsInput = ModalHandlers & { modal: ModalView; referenceTime?: string | undefined };
export type ModalProps = ModalPropsInput;
export type ModalSlots = Record<string, never>;
export const Modal = defineRenderer<ModalProps, ModalPropsInput, ModalSlots>("Modal", [
  "modal",
  "referenceTime",
  "onSubmit",
  "onClose",
], [], (input, display) => {
  const uid = useId();
  let selectionsFor = "";
  let selections: Record<string, string[]> = {};

  function renderField({ id: labelId, label, description, component: field }: LabelView): VNodeChild {
    const id = `${uid}-${labelId}`;
    const required = "required" in field && field.required;
    const title = [
      label,
      required
        ? <span class="dui-modal-required" aria-hidden="true"> *</span>
        : null,
    ];
    const help = description
      ? <small>{description}</small>
      : null;
    if (field.kind === "checkbox") {
      return (
        <label key={labelId} class="dui-modal-choice">
          <input type="checkbox" name={field.id} value="true" checked={field.default} disabled={field.disabled} />
          <span>
            <span class="dui-modal-label">{label}</span>
            {help}
          </span>
        </label>
      );
    }
    if (field.kind === "radio-group" || field.kind === "checkbox-group") {
      return (
        <fieldset key={labelId} class="dui-modal-field" disabled={field.disabled}>
          <legend class="dui-modal-label">{title}</legend>
          {help}
          {field.options.map(option => (
            <label key={option.value} class="dui-modal-choice">
              <input
                type={field.kind === "radio-group"
                  ? "radio"
                  : "checkbox"}
                name={field.id}
                value={option.value}
                checked={option.default}
                required={field.kind === "radio-group" && field.required}
              />
              <span>
                {option.label}
                {option.description
                  ? <small>{option.description}</small>
                  : null}
              </span>
            </label>
          ))}
        </fieldset>
      );
    }
    if (field.kind === "text-input" || field.kind === "file-upload") {
      return (
        <div key={labelId} class="dui-modal-field">
          <label class="dui-modal-label" for={id}>{title}</label>
          {help}
          {field.kind === "file-upload"
            ? <input id={id} class="dui-modal-input" type="file" name={field.id} accept={field.accept?.join(",")} multiple={(field.maxValues ?? 1) > 1} required={required} disabled={field.disabled} />
            : field.style === "paragraph"
              ? <textarea id={id} class="dui-modal-input" name={field.id} placeholder={field.placeholder} value={field.value} minlength={field.minLength} maxlength={field.maxLength} required={required} disabled={field.disabled} />
              : <input id={id} class="dui-modal-input" type="text" name={field.id} placeholder={field.placeholder} value={field.value} minlength={field.minLength} maxlength={field.maxLength} required={required} disabled={field.disabled} />}
        </div>
      );
    }
    return (
      <div key={labelId} class="dui-modal-field" role="group" aria-labelledby={id}>
        <span id={id} class="dui-modal-label">{title}</span>
        {help}
        <SelectMenu menu={field} onUpdate:values={values => void (selections[field.id] = values)} />
      </div>
    );
  }

  return () => {
    const { modal, referenceTime, onSubmit, onClose } = input(true);
    const labels = display.labels;
    if (selectionsFor !== modal.id) {
      selectionsFor = modal.id;
      selections = {};
    }
    function submit(event: Event): void {
      event.preventDefault();
      onSubmit?.(collectModalValues(modal, new FormData(event.currentTarget as HTMLFormElement), selections), modal.id);
    }
    return (
      <form key={modal.id} class="dui-modal" aria-labelledby={`${uid}-title`} onSubmit={submit}>
        <div class="dui-modal-header">
          <h2 id={`${uid}-title`}>{modal.title}</h2>
          <button type="button" class="dui-modal-close" aria-label={labels.closeModal} onClick={() => onClose?.(modal.id)}>×</button>
        </div>
        {modal.components.map(component => component.kind === "text-display"
          ? <TextDisplay key={component.id} content={component.content} referenceTime={referenceTime} />
          : renderField(component))}
        <div class="dui-modal-footer">
          <button type="button" class="dui-component-button dui-button-secondary" onClick={() => onClose?.(modal.id)}>{labels.cancel}</button>
          <button type="submit" class="dui-component-button dui-button-primary">{labels.submit}</button>
        </div>
      </form>
    );
  };
});
export type ModalEmits = { submit: Parameters<NonNullable<ModalProps["onSubmit"]>>; close: Parameters<NonNullable<ModalProps["onClose"]>> };
