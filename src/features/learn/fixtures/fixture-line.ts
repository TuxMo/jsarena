import type { FixtureResult } from "../../../core/challenges/evaluate";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { ChallengeVerdictText } from "../../../core/ui/text/verdicts";
export class FixtureLine {
  constructor(private readonly result: FixtureResult) {}
  text(): string {
    const { title, verdict } = this.result;
    return new Template(EN.learn.fixtureLine).fill({
      title,
      reason: new ChallengeVerdictText(verdict).text(),
    });
  }
}
