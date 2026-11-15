import { useRun } from "../../../app/run/use-run";
import { useServices } from "../../../app/services/services";
import type { DuelVerdict } from "../../../core/engine/match/duel";
import type { Opponent } from "../../../core/opponents/roster";
import type { Replay } from "../../../core/replay/record";
import type { Draft } from "../../../core/storage/draft";
import { Duel } from "./duel";
import { DuelAttempt } from "./duel-attempt";

export function useDuel(opponent: Opponent, draft: Draft): Duel {
  const { runtimes } = useServices();
  return new Duel(useRun<Replay<DuelVerdict>>(), new DuelAttempt({ opponent, draft }, runtimes));
}
