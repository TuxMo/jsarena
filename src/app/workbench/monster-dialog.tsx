import { EN } from "../../core/ui/locale/en";
import type { DraftController } from "../use-draft";
import { Sheet } from "../workspace/sheet";
import { MonsterCard } from "./monster-card";

export type MonsterDialogProps = {
  readonly controller: DraftController;
  readonly onClose: () => void;
};

export function MonsterDialog({ controller, onClose }: MonsterDialogProps) {
  return (
    <Sheet label={EN.workbench.monster} onClose={onClose}>
      <MonsterCard controller={controller} />
    </Sheet>
  );
}
