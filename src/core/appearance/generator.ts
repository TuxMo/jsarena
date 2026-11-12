import type { AppearanceIdentity } from "../contracts/appearance";
import { SeededRandom } from "../random/seeded-random";
import {
  type Appearance,
  CURRENT_GENERATOR_VERSION,
  NO_ACCESSORY,
  PALETTES,
  SILHOUETTE_PARTS,
  SILHOUETTES,
} from "./catalog";

const FALLBACK_PARTS = {
  silhouette: "ghost",
  paletteId: "moonlight",
  eyes: "round",
  mouth: "grin",
  accessory: NO_ACCESSORY,
} as const;

export function generateAppearance(identity: AppearanceIdentity): Appearance {
  if (identity.generatorVersion !== CURRENT_GENERATOR_VERSION) {
    return { ...identity, fallback: true, ...FALLBACK_PARTS };
  }
  return { ...identity, fallback: false, ...seededParts(identity.seed) };
}

function seededParts(seed: number) {
  const random = new SeededRandom(seed);
  const silhouette = random.pick(SILHOUETTES);
  const parts = SILHOUETTE_PARTS[silhouette];
  return {
    silhouette,
    paletteId: random.pick(PALETTES).id,
    eyes: random.pick(parts.eyes),
    mouth: random.pick(parts.mouths),
    accessory: random.pick(parts.accessories),
  };
}

export function rerollAppearance(current: AppearanceIdentity, entropy: number): AppearanceIdentity {
  const candidate = entropy >>> 0;
  const seed = candidate === current.seed ? (candidate + 1) >>> 0 : candidate;
  return { seed, generatorVersion: CURRENT_GENERATOR_VERSION };
}
