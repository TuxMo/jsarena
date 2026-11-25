import EN from "../../../core/ui/locale/frame.en.json";
import { Sheet } from "../../workspace/sheet";
import { HandleForm } from "./handle-form";

export type HandleDialogProps = {
  readonly onSaved: () => void;
  readonly onDismiss: () => void;
};

export function HandleDialog({ onSaved, onDismiss }: HandleDialogProps) {
  return (
    <Sheet label={EN.account.handleTitle} onClose={onDismiss}>
      <h2>{EN.account.handleTitle}</h2>
      <HandleForm onSaved={onSaved} />
    </Sheet>
  );
}
