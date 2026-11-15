import type { FixtureResult } from "../../../core/challenges/evaluate";
import { Hero } from "../../../core/challenges/objectives";
import EN from "../../../core/ui/locale/en.json";
export class FixtureLabels {
  constructor(private readonly result: FixtureResult) {}
  map(): ReadonlyMap<string, string> {
    const { combatants } = this.result.replay;
    const named = combatants.map(({ actorId, name }) => [actorId, name ?? actorId] as const);
    return new Map([...named, [Hero.ACTOR.id, EN.pit.you]]);
  }
}
