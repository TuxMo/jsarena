import type { BoardPainter } from "../board-painter";
import type { BoardGeometry } from "../layout";
import type { MonsterSprite } from "../monster-sprite";
import type { Motion } from "../motion/types";
import type { Presentation, PresentedActor } from "../presentation";
export class ArenaSprites {
  constructor(
    private readonly geometry: BoardGeometry,
    private readonly members: ReadonlyMap<string, MonsterSprite>,
  ) {}
  show(actors: readonly PresentedActor[], motion: Motion): void {
    for (const actor of actors) {
      const sprite = this.members.get(actor.actorId);
      sprite?.update(actor, this.geometry, motion);
    }
  }
}
export class ArenaDrawing {
  constructor(
    private readonly highlights: BoardPainter,
    private readonly sprites: ArenaSprites,
  ) {}
  show(presentation: Presentation, motion: Motion): void {
    this.highlights.paintHighlights(presentation.highlights);
    this.sprites.show(presentation.actors, motion);
  }
}
export class StagedArena {
  constructor(
    private readonly drawing: ArenaDrawing,
    private readonly textureKeys: ReadonlySet<string>,
  ) {}
  show(presentation: Presentation, motion: Motion): void {
    this.drawing.show(presentation, motion);
  }
  staleKeys(keep: ReadonlySet<string>): string[] {
    return [...this.textureKeys].filter((key) => !keep.has(key));
  }
}
