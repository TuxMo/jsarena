import type Phaser from "phaser";
import type { Appearance } from "../appearance/catalog";
import type { CombatantRoleName } from "../replay/record";
import type { BoardGeometry } from "./layout";
import type { Motion } from "./motion/types";
import type { PresentedActor } from "./presentation";
import { SpriteAssembly } from "./sprite/assembly";
import type { SpriteDetails } from "./sprite/details";
import type { SpriteMotion } from "./sprite-motion";
export type SpriteActor = {
  readonly role: CombatantRoleName;
  readonly label: string;
  readonly appearance: Appearance;
};
export class MonsterSprite {
  private static readonly GAZE_SHIFT = 0.05;
  readonly #motion: SpriteMotion;
  readonly #details: SpriteDetails;
  constructor(scene: Phaser.Scene, actor: SpriteActor, geometry: BoardGeometry) {
    const assembled = new SpriteAssembly(scene, actor).assemble(geometry.cellSize());
    this.#motion = assembled.motion;
    this.#details = assembled.details;
  }
  update(actor: PresentedActor, geometry: BoardGeometry, motion: Motion): void {
    const target = geometry.cellCenter(actor.position);
    this.#details.show(actor, geometry.cellSize() * MonsterSprite.GAZE_SHIFT);
    const scale = geometry.actorScale(actor.position);
    this.#motion.move(actor, { target, scale, depth: geometry.actorDepth(actor.position), motion });
  }
}
