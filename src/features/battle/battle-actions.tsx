import type { ReactNode } from "react";
import { RunToggle } from "../../app/workbench/run-toggle";
import { EN } from "../../core/ui/locale/en";

export type BattleActionsProps = {
  readonly running: boolean;
  readonly runnable: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
  readonly transfer: ReactNode;
};

export function BattleActions({ transfer, ...toggle }: BattleActionsProps) {
  return (
    <>
      <RunToggle {...toggle} label={EN.pit.run} />
      {transfer}
    </>
  );
}
