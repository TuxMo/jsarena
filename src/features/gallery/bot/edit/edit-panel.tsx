import type { ApiClient } from "../../../../app/api/client";
import type { BotPage } from "../../../../app/api/endpoints/published";
import { Sheet } from "../../../../app/workspace/sheet";
import EN from "../../../../core/ui/locale/en.json";
import { DescriptionField } from "../../publish/identity/description-field";
import { NameField } from "../../publish/name-field";
import { useEdit } from "./use-edit";

export type EditPanelProps = {
  readonly client: ApiClient;
  readonly bot: BotPage;
  readonly onClose: () => void;
};

export function EditPanel({ client, bot, onClose }: EditPanelProps) {
  const controls = useEdit(client, bot);
  const form = controls.form;
  return (
    <Sheet label={EN.published.editTitle} onClose={onClose}>
      <form className="bot-edit-form" onSubmit={(event) => form.submit(event)}>
        <NameField name={form.name()} onChange={(name) => form.rename(name)} />
        <DescriptionField
          description={form.description()}
          onChange={(description) => form.describe(description)}
        />
        <button type="submit">{EN.published.editSave}</button>
        <p role="status">{controls.message}</p>
      </form>
    </Sheet>
  );
}
