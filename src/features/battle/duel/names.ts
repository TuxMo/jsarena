import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelSide } from "../../../core/opponents/duel";
import type { Opponent } from "../../../core/opponents/roster";
import type { Replay } from "../../../core/replay/record";
import EN from "../../../core/ui/locale/en.json";
import { DuelVerdictText } from "../../../core/ui/text/verdicts";

export type DuelOutcome = { readonly winnerId: string | undefined; readonly text: string };

export class DuelNames {
  constructor(private readonly opponent: Opponent) {}

  nameOf(actorId: string): string {
    return actorId === DuelSide.PLAYER.id ? EN.pit.you : this.opponent.shortName;
  }

  labels(): ReadonlyMap<string, string> {
    return new Map([
      [DuelSide.PLAYER.id, EN.pit.you],
      [DuelSide.RIVAL.id, this.opponent.shortName],
    ]);
  }

  outcomeText(replay: Replay<DuelVerdict>): string {
    const verdict = new DuelVerdictText(replay.verdict, (actorId) => this.nameOf(actorId));
    return verdict.forSide(DuelSide.PLAYER.id);
  }

  outcome(replay: Replay<DuelVerdict>): DuelOutcome {
    const { verdict } = replay;
    return { winnerId: verdict.winnerId, text: this.outcomeText(replay) };
  }
}
