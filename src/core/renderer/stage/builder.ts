import type Phaser from "phaser";
import type { BoardLayout } from "../../contracts/state";
import { Board } from "../../engine/space/board";
import type { Combatant } from "../../replay/record";
import type { ArenaScene } from "../arena-scene";
import { BoardPainter } from "../board-painter";
import { BoardGeometry } from "../layout";
import { MonsterSprite } from "../monster-sprite";
import { StageAppearance } from "./appearance";
import { ArenaFrame } from "./frame";
import { ArenaDrawing, ArenaSprites, StagedArena } from "./staged";
export type Stage = { readonly board: BoardLayout; readonly combatants: readonly Combatant[] };
export class StageBuilder {
  constructor(
    private readonly scene: ArenaScene,
    private readonly stage: Stage,
  ) {}
  layers(): Map<string, string> {
    const { combatants } = this.stage;
    const layers = combatants.flatMap((combatant) => [...new StageAppearance(combatant).layers()]);
    return new Map(layers);
  }
  build(textureKeys: ReadonlySet<string>): StagedArena {
    const geometry = this.geometry();
    const drawing = this.drawing(geometry);
    return new StagedArena(drawing, textureKeys);
  }
  private drawing(geometry: BoardGeometry): ArenaDrawing {
    this.background(geometry);
    const highlights = new BoardPainter(this.graphics(), geometry);
    const sprites = this.sprites(geometry);
    new ArenaFrame(this.scene, geometry).paintForeground();
    return new ArenaDrawing(highlights, sprites);
  }
  private background(geometry: BoardGeometry): void {
    new ArenaFrame(this.scene, geometry).paintRear();
    new BoardPainter(this.graphics(), geometry).paintBoard(this.stage.board);
  }
  private graphics(): Phaser.GameObjects.Graphics {
    const { add } = this.scene;
    return add.graphics();
  }
  private geometry(): BoardGeometry {
    const cells = new Board(this.stage.board);
    const side = this.scene.size();
    const board = { columns: cells.width(), rows: cells.height() };
    return BoardGeometry.of(board, { width: side, height: side });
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
    const appearance = new StageAppearance(combatant).appearance();
    return new MonsterSprite(this.scene, { role, label: actorId, appearance }, geometry);
  }
}
