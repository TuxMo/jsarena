import type { ChallengeRun, FixtureResult } from "../../../core/challenges/evaluate";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
export class FinishedRun {
  constructor(private readonly run: ChallengeRun | undefined) {}
  exists(): boolean {
    return this.run !== undefined;
  }
  wraps(candidate: ChallengeRun | undefined): boolean {
    return this.run === candidate;
  }
  passed(): boolean {
    return this.run?.passed ?? false;
  }
  statusOr(fallback: string): string {
    const { run } = this;
    return run === undefined ? fallback : this.summary(run);
  }
  firstFixtureId(): string | undefined {
    const results = this.run?.results ?? [];
    const failing = results.find(({ verdict }) => !verdict.passed);
    return (failing ?? results[0])?.fixtureId;
  }
  result(fixtureId: string | undefined): FixtureResult | undefined {
    const results = this.run?.results ?? [];
    return results.find((result) => result.fixtureId === fixtureId);
  }
  private summary(run: ChallengeRun): string {
    const { results } = run;
    const passed = results.filter(({ verdict }) => verdict.passed).length;
    return new Template(EN.learn.summary).fill({ passed, total: results.length });
  }
}
