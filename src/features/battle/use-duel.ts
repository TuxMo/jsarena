import { useServices } from "../../app/services";
import { finishedResult, runStatus, useRun } from "../../app/use-run";
import type { DuelVerdict } from "../../core/engine/match/duel";
import { PLAYER_ID, runDuel } from "../../core/opponents/duel";
import type { Opponent } from "../../core/opponents/roster";
import type { Replay } from "../../core/replay/record";
import type { Draft } from "../../core/storage/draft";
import { EN } from "../../core/ui/locale/en";
import { describeDuelVerdict, type NameOf, uiText } from "../../core/ui/text";

export type Duel = {
  readonly running: boolean;
  readonly status: string;
  readonly replay: Replay<DuelVerdict> | undefined;
  readonly start: () => void;
  readonly stop: () => void;
};

export function useDuel(opponent: Opponent, draft: Draft): Duel {
  const { runtimes } = useServices();
  const run = useRun<Replay<DuelVerdict>>();
  const attempt = { opponent, strategy: draft.strategy, appearance: draft.appearance };
  const start = () =>
    run.start(
      (report) =>
        runDuel(
          { ...attempt, onTurn: (turn) => report(uiText(EN.pit.progress, { round: turn.round })) },
          runtimes,
        ),
      EN.pit.running,
    );
  const replay = finishedResult(run.state);
  const status = replay === undefined ? runStatus(run.state) : duelOutcomeText(replay, opponent);
  return { running: run.running, status, replay, start, stop: run.stop };
}

export function duelNameOf(opponent: Opponent): NameOf {
  return (id) => (id === PLAYER_ID ? EN.pit.you : opponent.shortName);
}

export function duelOutcomeText(replay: Replay<DuelVerdict>, opponent: Opponent): string {
  return describeDuelVerdict(replay.verdict, PLAYER_ID, duelNameOf(opponent));
}
