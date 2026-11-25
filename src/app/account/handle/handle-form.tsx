import { useId } from "react";
import EN from "../../../core/ui/locale/frame.en.json";
import type { HandleFormControls } from "./handle-form-controls";
import { HandleHint } from "./handle-hint";
import { useHandleForm } from "./use-handle-form";
export type FieldIds = { readonly input: string; readonly hint: string; readonly error: string };
export type HandleFieldProps = { readonly form: HandleFormControls };
export type HandleInputProps = HandleFieldProps & { readonly ids: FieldIds };
export function HandleForm({ onSaved }: { readonly onSaved: () => void }) {
  const form = useHandleForm(onSaved);
  return (
    <form onSubmit={(event) => form.submit(event)}>
      <HandleField form={form} />
      <button type="submit" disabled={form.busy()}>
        {form.busy() ? EN.account.handleSaving : EN.account.handleSave}
      </button>
    </form>
  );
}
export function HandleField({ form }: HandleFieldProps) {
  const ids = { input: useId(), hint: useId(), error: useId() };
  return (
    <>
      <label htmlFor={ids.input}>{EN.account.handleLabel}</label>
      <HandleInput form={form} ids={ids} />
      <p id={ids.hint}>{HandleHint.STANDARD.text()}</p>
      <p id={ids.error} role="alert">
        {form.error()}
      </p>
    </>
  );
}
export function HandleInput({ form, ids }: HandleInputProps) {
  return (
    <input
      id={ids.input}
      value={form.value()}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      aria-invalid={form.error() !== ""}
      aria-describedby={`${ids.hint} ${ids.error}`}
      onChange={({ target }) => form.type(target.value)}
    />
  );
}
