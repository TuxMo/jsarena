import type { DuelVerdict } from "../../../core/engine/match/duel";
import { DuelSide } from "../../../core/opponents/duel";
import type { Replay } from "../../../core/replay/record";
import EN from "../../../core/ui/locale/en.json";
import type { NameOf } from "../../../core/ui/text/events";
import { Template } from "../../../core/ui/text/template";
import { DuelVerdictText } from "../../../core/ui/text/verdicts";
import { DuelReport } from "./duel-report";
import { HealthSummary } from "./health-summary";
import { RejectedActions } from "./rejected-actions";
import { RejectedLines } from "./rejected-lines";

export type DuelSummaryProps = { readonly replay: Replay<DuelVerdict>; readonly nameOf: NameOf };

export function DuelSummary({ replay, nameOf }: DuelSummaryProps) {
  const report = new DuelReport(replay);
  const verdict = new DuelVerdictText(replay.verdict, nameOf);
  return (
    <section className="duel-summary">
      <h2>{EN.pit.result}</h2>
      <p className="outcome">{verdict.forSide(DuelSide.PLAYER.id)}</p>
      <p className="badge local">{EN.pit.local}</p>
      <p>{new Template(EN.pit.rounds).fill({ rounds: report.rounds() })}</p>
      <HealthSummary final={report.finalState()} nameOf={nameOf} />
      <h3>{EN.pit.rejected}</h3>
      <RejectedActions lines={new RejectedLines(replay, nameOf).counted()} />
    </section>
  );
}
