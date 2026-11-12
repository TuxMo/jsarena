import { CURRENT_GENERATOR_VERSION } from "../appearance/catalog";
import type { AppearanceIdentity } from "../contracts/appearance";
import { LANGUAGES, type Strategy } from "../contracts/strategy";
import { CHASER_SOURCE, PATROL_SOURCE, SURVIVOR_SOURCE } from "./strategies";

export type Opponent = {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly temperament: string;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
};

const PATROL: Opponent = {
  id: "patrol",
  name: "The Lantern Patrol",
  shortName: "Patrol",
  temperament: "Walks the same square route every time and strikes anything that steps beside it.",
  strategy: { language: LANGUAGES.javascript, source: PATROL_SOURCE },
  appearance: { seed: 2_718_281, generatorVersion: CURRENT_GENERATOR_VERSION },
};

const CHASER: Opponent = {
  id: "chaser",
  name: "The Hungry Chaser",
  shortName: "Chaser",
  temperament: "Heads straight for you and attacks the moment it arrives.",
  strategy: { language: LANGUAGES.javascript, source: CHASER_SOURCE },
  appearance: { seed: 3_141_592, generatorVersion: CURRENT_GENERATOR_VERSION },
};

const SURVIVOR: Opponent = {
  id: "survivor",
  name: "The Wary Survivor",
  shortName: "Survivor",
  temperament: "Fights only when it is at least as healthy as you, and backs away otherwise.",
  strategy: { language: LANGUAGES.javascript, source: SURVIVOR_SOURCE },
  appearance: { seed: 1_618_033, generatorVersion: CURRENT_GENERATOR_VERSION },
};

export const OPPONENTS: readonly Opponent[] = [PATROL, CHASER, SURVIVOR];

export const DEFAULT_OPPONENT: Opponent = CHASER;

export function findOpponent(id: string): Opponent | undefined {
  return OPPONENTS.find((opponent) => opponent.id === id);
}
