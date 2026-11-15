import type { ChallengeRun } from "../../../core/challenges/evaluate";
import type { FinishedRun } from "./finished-run";
export class FixtureChoice {
  static readonly NONE = new FixtureChoice(undefined, undefined);
  static of(run: ChallengeRun | undefined, fixtureId: string): FixtureChoice {
    return new FixtureChoice(run, fixtureId);
  }
  private constructor(
    private readonly run: ChallengeRun | undefined,
    private readonly fixtureId: string | undefined,
  ) {}
  idFor(finished: FinishedRun): string | undefined {
    return finished.wraps(this.run) ? this.fixtureId : finished.firstFixtureId();
  }
}
