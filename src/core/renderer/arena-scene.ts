import Phaser from "phaser";
import { generateAppearance } from "../appearance/generator";
import type { BoardLayout as Layout } from "../contracts/state";
import { Board } from "../engine/space/board";
import type { Combatant } from "../replay/record";
import { paintBoard, paintHighlights } from "./board-painter";
import { type BoardLayout, boardLayout } from "./layout";
import { MonsterSprite } from "./monster-sprite";
import type { Presentation } from "./presentation";
import type { Motion } from "./sprite-motion";
import { appearanceLayers, loadTexture } from "./textures";

export const ARENA_SIZE = 480;

export type Stage = { readonly board: Layout; readonly combatants: readonly Combatant[] };

type Staged = {
  readonly layout: BoardLayout;
  readonly sprites: ReadonlyMap<string, MonsterSprite>;
  readonly highlights?: Phaser.GameObjects.Graphics;
  readonly textureKeys: ReadonlySet<string>;
};

const UNSTAGED: Staged = {
  layout: { cellSize: 1, originX: 0, originY: 0 },
  sprites: new Map(),
  textureKeys: new Set(),
};

export class ArenaScene extends Phaser.Scene {
  readonly #created = Promise.withResolvers<void>();
  #staged: Staged = UNSTAGED;

  constructor() {
    super("arena");
  }

  get ready(): Promise<void> {
    return this.#created.promise;
  }

  create(): void {
    this.#created.resolve();
  }

  async stage(stage: Stage): Promise<void> {
    const layers = combatantLayers(stage.combatants);
    await Promise.all([...layers].map(([key, svg]) => loadTexture(this.textures, key, svg)));
    const textureKeys = new Set(layers.keys());
    this.#clear(textureKeys);
    this.#staged = this.#build(stage, textureKeys);
  }

  show(presentation: Presentation, motion: Motion): void {
    const { layout, sprites, highlights } = this.#staged;
    if (highlights !== undefined) {
      paintHighlights(highlights, presentation.highlights, layout);
    }
    for (const actor of presentation.actors) {
      sprites.get(actor.actorId)?.update(actor, layout, motion);
    }
  }

  #build(stage: Stage, textureKeys: ReadonlySet<string>): Staged {
    const layout = layoutFor(stage.board);
    paintBoard(this.add.graphics(), stage.board, layout);
    const highlights = this.add.graphics();
    return { layout, sprites: spritesFor(this, stage.combatants, layout), highlights, textureKeys };
  }

  #clear(keep: ReadonlySet<string>): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    const stale = [...this.#staged.textureKeys].filter((key) => !keep.has(key));
    for (const key of stale) {
      this.textures.remove(key);
    }
  }
}

function combatantLayers(combatants: readonly Combatant[]): Map<string, string> {
  const appearances = combatants.map((combatant) => generateAppearance(combatant.appearance));
  return new Map(appearances.flatMap((appearance) => [...appearanceLayers(appearance)]));
}

function layoutFor(board: Layout): BoardLayout {
  const cells = new Board(board);
  const grid = { columns: cells.width(), rows: cells.height() };
  return boardLayout(grid, { width: ARENA_SIZE, height: ARENA_SIZE });
}

function spritesFor(
  scene: Phaser.Scene,
  combatants: readonly Combatant[],
  layout: BoardLayout,
): Map<string, MonsterSprite> {
  const sprite = (combatant: Combatant) =>
    new MonsterSprite(
      scene,
      {
        role: combatant.role,
        label: combatant.actorId,
        appearance: generateAppearance(combatant.appearance),
      },
      layout,
    );
  return new Map(combatants.map((combatant) => [combatant.actorId, sprite(combatant)]));
}
