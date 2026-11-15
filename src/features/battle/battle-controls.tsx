import type { DraftControls } from "../../app/draft/draft-controls";
import { PublishAction } from "../../app/online-actions/publish-action";
import { RunControls } from "../../app/workbench/run-controls";
import { RunToggle } from "../../app/workbench/run-toggle";
import EN from "../../core/ui/locale/en.json";
import type { Duel } from "./duel/duel";
import type { NoticeSlot } from "./strategy-file/import-notice";
import { StrategyTransfer } from "./strategy-file/strategy-transfer";
import { useExportSlot, useFileImport } from "./strategy-file/use-strategy-file";
export type BattleControlsProps = {
  readonly controller: DraftControls;
  readonly duel: Duel;
  readonly notices: NoticeSlot;
  readonly runnable: boolean;
};
export type BattleTransferProps = {
  readonly controller: DraftControls;
  readonly notices: NoticeSlot;
};
export function BattleControls({ controller, duel, notices, runnable }: BattleControlsProps) {
  return (
    <RunControls
      controller={controller}
      status={notices.statusOr(duel.status())}
      actions={
        <>
          <RunToggle
            running={duel.isRunning()}
            runnable={runnable}
            label={EN.pit.run}
            onRun={() => notices.startRun(duel)}
            onStop={() => duel.stop()}
          />
          <PublishAction draft={controller.draft()} />
        </>
      }
    />
  );
}
export function BattleTransfer({ controller, notices }: BattleTransferProps) {
  const exports = useExportSlot();
  const importing = useFileImport(controller, notices);
  return (
    <StrategyTransfer
      exportUrl={exports.urlFor(controller.draft())}
      onExport={() => exports.replace(controller.draft())}
      onImport={(chosen) => void importing.run(chosen)}
    />
  );
}
