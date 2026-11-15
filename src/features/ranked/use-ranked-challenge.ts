import { useMemo } from "react";
import type { RunControls } from "../../app/run/run-controls";
import { useServices } from "../../app/services/services";
import type { RankedApi } from "./duel/api";
import { RankedChallenge } from "./duel/challenge";
import { RankedMatch } from "./duel/match";
import type { ChallengeOutcome } from "./duel/outcome";
import { RankedStart } from "./ranked-start";
export function useRankedChallenge(
  api: RankedApi,
  run: RunControls<ChallengeOutcome>,
): RankedStart {
  const { runtimes } = useServices();
  const challenge = useMemo(
    () => new RankedChallenge(api, new RankedMatch(runtimes)),
    [api, runtimes],
  );
  return new RankedStart(run, challenge);
}
