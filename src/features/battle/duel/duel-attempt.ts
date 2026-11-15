import type { RunTask } from "../../../app/run/run-launch";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelRun } from "../../../core/opponents/duel";
import type { Opponent } from "../../../core/opponents/roster";
import type { Replay } from "../../../core/replay/record";
import type { LanguageRuntimes } from "../../../core/sandbox/strategy";
import type { Draft } from "../../../core/storage/draft";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { DuelNames } from "./names";

export type DuelSetup = { readonly opponent: Opponent; readonly draft: Draft };

export class DuelAttempt {
  constructor(
    private readonly setup: DuelSetup,
    private readonly runtimes: LanguageRuntimes,
  ) {}

  task(): RunTask<Replay<DuelVerdict>> {
    return (report) => this.runWith(report).run();
  }

  outcomeText(replay: Replay<DuelVerdict>): string {
    return new DuelNames(this.setup.opponent).outcomeText(replay);
  }

  private runWith(report: (progress: string) => void): DuelRun {
    const { opponent, draft } = this.setup;
    const { strategy, appearance } = draft;
    const onTurn = (turn: { readonly round: number }) =>
      report(new Template(EN.pit.progress).fill({ round: turn.round }));
    return new DuelRun({ opponent, strategy, appearance, onTurn }, this.runtimes);
  }
}
