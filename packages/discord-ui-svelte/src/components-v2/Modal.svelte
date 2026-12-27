<script module lang="ts">
  import type { ModalHandlers, ModalView } from "@arcscord/discord-ui-core";

  export type ModalProps = ModalHandlers & { modal: ModalView; referenceTime?: string | undefined };
</script>

<script lang="ts">
  import { collectModalValues, defaultDisplayOptions } from "@arcscord/discord-ui-core";
  import { getDisplayOptions } from "../display-context.js";
  import SelectMenu from "./SelectMenu.svelte";
  import TextDisplay from "./TextDisplay.svelte";

  const { modal, referenceTime, onSubmit, onClose }: ModalProps = $props();
  const display = getDisplayOptions();
  const labels = $derived({
    ...defaultDisplayOptions.labels,
    ...display().labels,
  });
  const uid = $props.id();
  const selections: Record<string, string[]> = {};

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    onSubmit?.(collectModalValues(modal, new FormData(event.currentTarget as HTMLFormElement), selections), modal.id);
  }
</script>

{#key modal.id}
  <form class="dui-modal" aria-labelledby={`${uid}-title`} onsubmit={submit}>
    <div class="dui-modal-header">
      <h2 id={`${uid}-title`}>{modal.title}</h2>
      <button type="button" class="dui-modal-close" aria-label={labels.closeModal} onclick={() => onClose?.(modal.id)}>×</button>
    </div>
    {#each modal.components as component (component.id)}
      {#if component.kind === "text-display"}
        <TextDisplay content={component.content} {referenceTime} />
      {:else}
        {@const field = component.component}
        {@const id = `${uid}-${component.id}`}
        {@const required = "required" in field && field.required}
        {#snippet title()}{component.label}{#if required}<span class="dui-modal-required" aria-hidden="true"> *</span>{/if}{/snippet}
        {#snippet description()}{#if component.description}<small id={`${id}-description`}>{component.description}</small>{/if}{/snippet}
        {#if field.kind === "checkbox"}
          <label class="dui-modal-choice">
            <input type="checkbox" name={field.id} value="true" defaultChecked={field.default} disabled={field.disabled} />
            <span><span class="dui-modal-label">{component.label}</span>{@render description()}</span>
          </label>
        {:else if field.kind === "radio-group" || field.kind === "checkbox-group"}
          <fieldset class="dui-modal-field" disabled={field.disabled}>
            <legend class="dui-modal-label">{@render title()}</legend>
            {@render description()}
            {#each field.options as option (option.value)}
              <label class="dui-modal-choice">
                <input type={field.kind === "radio-group"
                  ? "radio"
                  : "checkbox"} name={field.id} value={option.value} defaultChecked={option.default} required={field.kind === "radio-group" && field.required} />
                <span>{option.label}{#if option.description}<small>{option.description}</small>{/if}</span>
              </label>
            {/each}
          </fieldset>
        {:else if field.kind === "text-input" || field.kind === "file-upload"}
          <div class="dui-modal-field">
            <label class="dui-modal-label" for={id}>{@render title()}</label>
            {@render description()}
            {#if field.kind === "file-upload"}
              <input {id} class="dui-modal-input" type="file" name={field.id} accept={field.accept?.join(",")} multiple={(field.maxValues ?? 1) > 1} {required} disabled={field.disabled} />
            {:else if field.style === "paragraph"}
              <textarea {id} class="dui-modal-input" name={field.id} placeholder={field.placeholder} defaultValue={field.value} minlength={field.minLength} maxlength={field.maxLength} {required} disabled={field.disabled}></textarea>
            {:else}
              <input {id} class="dui-modal-input" type="text" name={field.id} placeholder={field.placeholder} defaultValue={field.value} minlength={field.minLength} maxlength={field.maxLength} {required} disabled={field.disabled} />
            {/if}
          </div>
        {:else}
          <div class="dui-modal-field" role="group" aria-labelledby={id}>
            <span {id} class="dui-modal-label">{@render title()}</span>
            {@render description()}
            <SelectMenu menu={field} onChange={values => selections[field.id] = values} />
          </div>
        {/if}
      {/if}
    {/each}
    <div class="dui-modal-footer">
      <button type="button" class="dui-component-button dui-button-secondary" onclick={() => onClose?.(modal.id)}>{labels.cancel}</button>
      <button type="submit" class="dui-component-button dui-button-primary">{labels.submit}</button>
    </div>
  </form>
{/key}
