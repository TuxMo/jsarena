import { VerificationState } from "../../core/ranked/verification";
import type { ChallengeOutcome } from "./duel/outcome";
import { VerificationLabel } from "./verification-label";
export type RankedStatusProps = {
  readonly status: string;
  readonly outcome: ChallengeOutcome | undefined;
};
export function FinishedStatus({ outcome }: { readonly outcome: ChallengeOutcome }) {
  return (
    <>
      {outcome.show({
        refused: (failure) => <p>{failure.message()}</p>,
        recorded: () => <VerificationLabel state={VerificationState.SUBMITTED.name} />,
        local: (_replay, failure) => (
          <>
            <p>{failure.message()}</p>
            <VerificationLabel state={VerificationState.LOCAL.name} />
          </>
        ),
      })}
    </>
  );
}
export function RankedStatus({ status, outcome }: RankedStatusProps) {
  return (
    <div role="status">
      <p>{status}</p>
      {outcome && <FinishedStatus outcome={outcome} />}
    </div>
  );
}
