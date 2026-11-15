import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import EN from "../../../core/ui/locale/en.json";
import { StagePlaceholder } from "../../../core/ui/stage-placeholder";
import { FixtureReplay } from "./fixture-replay";
import { FixtureResults } from "./fixture-results";

export type FixtureStageProps = {
  readonly finished: ChallengeRun | undefined;
  readonly selected: FixtureResult | undefined;
  readonly onSelect: (fixtureId: string) => void;
};

export function FixtureStage({ finished, selected, onSelect }: FixtureStageProps) {
  return (
    <section className="stage" aria-label={EN.learn.stage}>
      {selected === undefined ? <StagePlaceholder /> : <FixtureReplay result={selected} />}
      {finished !== undefined && (
        <FixtureResults run={finished} selectedId={selected?.fixtureId} onSelect={onSelect} />
      )}
    </section>
  );
}
