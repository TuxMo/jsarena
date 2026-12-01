import type { ReactNode } from "react";
import { useMotion } from "../../../app/motion/use-motion";
import {
  type ChallengeAttempt,
  ChallengeOpening,
  type ChallengeRun,
  type FixtureResult,
} from "../../../core/challenges/evaluate";
import type { OpeningRecord } from "../../../core/replay/opening-record";
import EN from "../../../core/ui/locale/en.json";
import { OpeningPreview } from "../../../core/ui/replay/opening/preview";
import { StandbyReplayControls } from "../../../core/ui/replay/replay-controls";
import { FixtureOpeningLabels } from "./fixture-labels";
import { FixtureReplay } from "./fixture-replay";
import { FixtureResults } from "./fixture-results";

export type FixtureStageProps = {
  readonly finished: ChallengeRun | undefined;
  readonly selected: FixtureResult | undefined;
  readonly onSelect: (fixtureId: string) => void;
  readonly attempt: ChallengeAttempt;
  readonly action: ReactNode;
};

export function FixtureStage({ finished, selected, onSelect, attempt, action }: FixtureStageProps) {
  const opening = new ChallengeOpening(attempt).record();
  return (
    <section className="stage" aria-label={EN.learn.stage}>
      {selected === undefined ? (
        <FixtureOpeningPreview opening={opening} action={action} />
      ) : (
        <FixtureReplay result={selected} action={action} />
      )}
      {finished !== undefined && (
        <FixtureResults run={finished} selectedId={selected?.fixtureId} onSelect={onSelect} />
      )}
    </section>
  );
}

export function FixtureOpeningPreview({
  opening,
  action,
}: {
  readonly opening: OpeningRecord;
  readonly action: ReactNode;
}) {
  const reduced = useMotion().isReduced();
  const labels = new FixtureOpeningLabels(opening).map();
  return (
    <section className="replay">
      <OpeningPreview opening={opening} labels={labels} reducedMotion={reduced} />
      {action}
      <StandbyReplayControls />
    </section>
  );
}
