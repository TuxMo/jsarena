import type { FixtureResult } from "../../../core/challenges/evaluate";
import { Hero } from "../../../core/challenges/objectives";
import type { ReplayOutcome } from "../../../core/ui/replay/replay-player";
import { FixtureLine } from "./fixture-line";
export class FixtureOutcome {
  constructor(private readonly result: FixtureResult) {}
  value(): ReplayOutcome {
    return { winnerId: this.winnerId(), text: new FixtureLine(this.result).text() };
  }
  private winnerId(): string | undefined {
    const { verdict } = this.result;
    return verdict.passed ? Hero.ACTOR.id : undefined;
  }
}
