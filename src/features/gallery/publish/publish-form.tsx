import type { ApiClient } from "../../../app/api/client";
import type { Draft } from "../../../core/storage/draft";
import EN from "../../../core/ui/locale/en.json";
import { DescriptionField } from "./identity/description-field";
import { NameField } from "./name-field";
import { PublishOutcome } from "./publish-outcome";
import { usePublishForm } from "./use-form";

export type PublishFormProps = { readonly client: ApiClient; readonly draft: Draft };

export function PublishForm({ client, draft }: PublishFormProps) {
  const controls = usePublishForm(client, draft);
  const state = controls.state();
  return (
    <form onSubmit={(event) => controls.submit(event)} className="publish-form">
      <NameField name={controls.name()} onChange={(text) => controls.type(text)} />
      <DescriptionField
        description={controls.description()}
        onChange={(text) => controls.describe(text)}
      />
      <button type="submit" disabled={state.isWorking()}>
        {EN.published.publishConfirm}
      </button>
      <PublishOutcome state={state} />
    </form>
  );
}
