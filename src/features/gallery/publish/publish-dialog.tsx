import { Sheet } from "../../../app/workspace/sheet";
import EN from "../../../core/ui/locale/en.json";
import { PublishForm, type PublishFormProps } from "./publish-form";
import { PublishWarning } from "./publish-warning";

export type PublishDialogProps = PublishFormProps & { readonly onClose: () => void };

export function PublishDialog({ client, draft, onClose }: PublishDialogProps) {
  return (
    <Sheet label={EN.published.publishTitle} onClose={onClose}>
      <PublishWarning />
      <PublishForm client={client} draft={draft} />
    </Sheet>
  );
}
