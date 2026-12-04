import type { FixtureResult } from "../../../core/challenges/evaluate";
import { Hero } from "../../../core/challenges/objectives";
import type { OpeningRecord } from "../../../core/replay/opening-record";
import EN from "../../../core/ui/locale/en.json";
export class FixtureLabels {
  constructor(private readonly result: FixtureResult) {}
  nameOf(actorId: string): string {
    const labels = this.map();
    return labels.get(actorId) ?? actorId;
  }
  map(): ReadonlyMap<string, string> {
    const { combatants } = this.result.replay;
    const named = combatants.map(({ actorId, name }) => [actorId, name ?? actorId] as const);
    return new Map([...named, [Hero.ACTOR.id, EN.pit.you]]);
  }
}
export class FixtureOpeningLabels {
  constructor(private readonly opening: OpeningRecord) {}
  map(): ReadonlyMap<string, string> {
    const { combatants } = this.opening;
    const named = combatants.map(({ actorId, name }) => [actorId, name ?? actorId] as const);
    return new Map([...named, [Hero.ACTOR.id, EN.pit.you]]);
  }
}
