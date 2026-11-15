import type Phaser from "phaser";
import { AppearanceGenerator } from "../../appearance/generator";
import type { BoardLayout } from "../../contracts/state";
import { Board } from "../../engine/space/board";
import type { Combatant } from "../../replay/record";
import type { ArenaScene } from "../arena-scene";
import { BoardPainter } from "../board-painter";
import { BoardGeometry } from "../layout";
import { MonsterSprite } from "../monster-sprite";
import { AppearanceTextures } from "../textures";
import { ArenaDrawing, ArenaSprites, StagedArena } from "./staged";
export type Stage = { readonly board: BoardLayout; readonly combatants: readonly Combatant[] };
export class StageBuilder {
  constructor(
    private readonly scene: ArenaScene,
    private readonly stage: Stage,
  ) {}
  layers(): Map<string, string> {
    const { combatants } = this.stage;
    const appearances = combatants.map((combatant) => this.appearanceOf(combatant));
    return new Map(appearances.flatMap((look) => [...new AppearanceTextures(look).layers()]));
  }
  build(textureKeys: ReadonlySet<string>): StagedArena {
    const geometry = this.geometry();
    new BoardPainter(this.graphics(), geometry).paintBoard(this.stage.board);
    const highlights = new BoardPainter(this.graphics(), geometry);
    const drawing = new ArenaDrawing(highlights, this.sprites(geometry));
    return new StagedArena(drawing, textureKeys);
  }
  private graphics(): Phaser.GameObjects.Graphics {
    const { add } = this.scene;
    return add.graphics();
  }
  private geometry(): BoardGeometry {
    const cells = new Board(this.stage.board);
    const side = this.scene.size();
    return BoardGeometry.of(
      { columns: cells.width(), rows: cells.height() },
      { width: side, height: side },
    );
  }
  private sprites(geometry: BoardGeometry): ArenaSprites {
    const { combatants } = this.stage;
    const entries = combatants.map(
      (combatant) => [combatant.actorId, this.spriteOf(combatant, geometry)] as const,
    );
    return new ArenaSprites(geometry, new Map(entries));
  }
  private spriteOf(combatant: Combatant, geometry: BoardGeometry): MonsterSprite {
    const { role, actorId } = combatant;
    const appearance = this.appearanceOf(combatant);
    return new MonsterSprite(this.scene, { role, label: actorId, appearance }, geometry);
  }
  private appearanceOf(combatant: Combatant) {
    return AppearanceGenerator.CURRENT.generate(combatant.appearance);
  }
}
