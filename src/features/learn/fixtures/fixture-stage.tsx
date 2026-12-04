import { useMotion } from "../../../app/motion/use-motion";
import {
  type ChallengeAttempt,
  ChallengeOpening,
  type FixtureResult,
} from "../../../core/challenges/evaluate";
import type { OpeningRecord } from "../../../core/replay/opening-record";
import EN from "../../../core/ui/locale/en.json";
import { OpeningPreview } from "../../../core/ui/replay/opening/preview";
import { type ReplayLaunch, StandbyReplayControls } from "../../../core/ui/replay/replay-controls";
import { FixtureOpeningLabels } from "./fixture-labels";
import { FixtureReplay } from "./fixture-replay";

export type FixtureStageProps = Omit<ReplayLaunch, "required" | "available"> & {
  readonly selected: FixtureResult | undefined;
  readonly attempt: ChallengeAttempt;
  readonly runnable: boolean;
  readonly stale: boolean;
};

export function FixtureStage(props: FixtureStageProps) {
  const { selected, attempt } = props;
  const opening = new ChallengeOpening(attempt).record();
  const launch = new FixtureLaunch(props).value();
  return (
    <section className="stage" aria-label={EN.learn.stage}>
      {selected === undefined ? (
        <FixtureOpeningPreview opening={opening} launch={launch} />
      ) : (
        <FixtureReplay result={selected} launch={launch} />
      )}
    </section>
  );
}

export function FixtureOpeningPreview({
  opening,
  launch,
}: {
  readonly opening: OpeningRecord;
  readonly launch: ReplayLaunch;
}) {
  const reduced = useMotion().isReduced();
  const labels = new FixtureOpeningLabels(opening).map();
  return (
    <section className="replay">
      <OpeningPreview opening={opening} labels={labels} reducedMotion={reduced} />
      <StandbyReplayControls {...launch} />
    </section>
  );
}

export class FixtureLaunch {
  constructor(private readonly props: FixtureStageProps) {}
  value(): ReplayLaunch {
    const { running, runnable, stale, onPlay, onStop } = this.props;
    return { required: stale, running, available: runnable, onPlay, onStop };
  }
}
