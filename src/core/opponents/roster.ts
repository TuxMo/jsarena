import { GeneratorVersion } from "../appearance/catalog";
import type { AppearanceIdentity } from "../contracts/appearance";
import { Language, type Strategy } from "../contracts/strategy";
import { ChaserSource, type OpponentSource, PatrolSource, SurvivorSource } from "./strategies";
export type Opponent = {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly temperament: string;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
};
class Profile {
  constructor(
    private readonly source: OpponentSource,
    private readonly seed: number,
  ) {}
  opponent(names: Pick<Opponent, "id" | "name" | "shortName" | "temperament">): Opponent {
    const strategy = { language: Language.JAVASCRIPT.name, source: this.source.text() };
    const appearance = { seed: this.seed, generatorVersion: GeneratorVersion.CURRENT.value() };
    return { ...names, strategy, appearance };
  }
}
export class Opponents {
  private static readonly CHASER = new Profile(new ChaserSource(), 3_141_592).opponent({
    id: "chaser",
    name: "The Hungry Chaser",
    shortName: "Chaser",
    temperament: "Heads straight for you and attacks the moment it arrives.",
  });
  static readonly ROSTER = new Opponents(
    [
      new Profile(new PatrolSource(), 2_718_281).opponent({
        id: "patrol",
        name: "The Lantern Patrol",
        shortName: "Patrol",
        temperament:
          "Walks the same square route every time and strikes anything that steps beside it.",
      }),
      Opponents.CHASER,
      new Profile(new SurvivorSource(), 1_618_033).opponent({
        id: "survivor",
        name: "The Wary Survivor",
        shortName: "Survivor",
        temperament: "Fights only when it is at least as healthy as you, and backs away otherwise.",
      }),
    ],
    Opponents.CHASER,
  );
  private constructor(
    private readonly members: readonly Opponent[],
    private readonly fallback: Opponent,
  ) {}
  all(): readonly Opponent[] {
    return this.members;
  }
  default(): Opponent {
    return this.fallback;
  }
  find(id: string): Opponent | undefined {
    return this.members.find((opponent) => opponent.id === id);
  }
  picked(id: string): Opponent {
    return this.find(id) ?? this.fallback;
  }
}
