import type { DraftControls } from "../../app/draft/draft-controls";
import EN from "../../core/ui/locale/en.json";
import type { ReplayLaunch } from "../../core/ui/replay/replay-controls";
import type { Duel } from "./duel/duel";
import type { NoticeSlot } from "./strategy-file/import-notice";
import { StrategyTransfer } from "./strategy-file/strategy-transfer";
import { useExportSlot, useFileImport } from "./strategy-file/use-strategy-file";
export type BattleLaunchProps = {
  readonly duel: Duel;
  readonly notices: NoticeSlot;
  readonly runnable: boolean;
};
export type BattleTransferProps = {
  readonly controller: DraftControls;
  readonly notices: NoticeSlot;
};
export type BattleStatusProps = { readonly duel: Duel; readonly notices: NoticeSlot };
export class BattleLaunch {
  constructor(private readonly props: BattleLaunchProps) {}
  value(): ReplayLaunch {
    const { duel, notices, runnable } = this.props;
    return {
      required: duel.replay() === undefined || duel.problem() !== undefined,
      running: duel.isRunning(),
      available: runnable,
      onPlay: () => notices.startRun(duel),
      onStop: () => duel.stop(),
      playLabel: EN.pit.run,
    };
  }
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
export function BattleStatus({ duel, notices }: BattleStatusProps) {
  return (
    <p className="visually-hidden" role="status">
      {notices.statusOr(duel.status())}
    </p>
  );
}
