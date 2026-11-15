import { useRun } from "../../app/run/use-run";
import EN from "../../core/ui/locale/en.json";
import type { RankedApi } from "./duel/api";
import type { RankedAttempt } from "./duel/challenge";
import type { ChallengeOutcome } from "./duel/outcome";
import { RankedResult } from "./ranked-result";
import type { RankedStart } from "./ranked-start";
import { RankedStatus } from "./ranked-status";
import { useRankedChallenge } from "./use-ranked-challenge";

export type RankedPanelProps = { readonly api: RankedApi; readonly attempt: RankedAttempt };

export type StartChallengeProps = {
  readonly challenge: RankedStart;
  readonly attempt: RankedAttempt;
  readonly running: boolean;
};

export function RankedPanel({ api, attempt }: RankedPanelProps) {
  const run = useRun<ChallengeOutcome>();
  const challenge = useRankedChallenge(api, run);
  const outcome = run.result();
  return (
    <section className="ranked-panel" aria-labelledby="ranked-title">
      <h2 id="ranked-title">{EN.ranked.title}</h2>
      <p>{EN.ranked.intro}</p>
      <StartChallenge challenge={challenge} attempt={attempt} running={run.isRunning()} />
      <RankedStatus status={run.status()} outcome={outcome} />
      {outcome && <RankedResult outcome={outcome} />}
    </section>
  );
}

export function StartChallenge({ challenge, attempt, running }: StartChallengeProps) {
  return (
    <button type="button" disabled={running} onClick={() => challenge.start(attempt)}>
      {challenge.startLabel()}
    </button>
  );
}
