import EN from "../../../core/ui/locale/en.json";
import type { DraftControls } from "../../draft/draft-controls";
import { Sheet } from "../../workspace/sheet";
import { MonsterCard } from "./monster-card";

export type MonsterDialogProps = {
  readonly controller: DraftControls;
  readonly onClose: () => void;
};

export function MonsterDialog({ controller, onClose }: MonsterDialogProps) {
  return (
    <Sheet label={EN.workbench.monster} onClose={onClose}>
      <MonsterCard controller={controller} onSave={onClose} />
    </Sheet>
  );
}
