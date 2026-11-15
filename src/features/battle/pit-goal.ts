import { ArenaRules } from "../../core/engine/match/setup";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";

export class PitGoal {
  static readonly DEFAULT = new PitGoal(ArenaRules.DEFAULT);

  private constructor(private readonly rules: ArenaRules) {}

  text(): string {
    return new Template(EN.pit.goal).fill({ rounds: this.rules.roundCap() });
  }
}
