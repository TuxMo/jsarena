import { type BoardLayout, CellKind } from "../../contracts/state";
import { Board } from "../../engine/space/board";
import type { Presentation } from "../../renderer/presentation";
import EN from "../locale/en.json";
import { ActorLine, HighlightLine } from "../text/board";
import { Template } from "../text/template";

export type ArenaDescriptionProps = {
  readonly board: BoardLayout;
  readonly presentation: Presentation;
};

export class MapDescription {
  private static readonly LANDMARKS = [
    CellKind.EXIT.name,
    CellKind.TRAP.name,
    CellKind.WALL.name,
  ] as const;

  private readonly board: Board;

  constructor(layout: BoardLayout) {
    this.board = new Board(layout);
  }

  lines(): string[] {
    const size = new Template(EN.board.size).fill({
      width: this.board.width(),
      height: this.board.height(),
    });
    return [size, ...MapDescription.LANDMARKS.flatMap((kind) => this.landmarkLine(kind))];
  }

  private landmarkLine(kind: (typeof MapDescription.LANDMARKS)[number]): string[] {
    const positions = this.board.positionsOf(kind);
    const cells = positions.map((cell) => new Template(EN.board.cell).fill(cell));
    const group = { kind: EN.board.cellKinds[kind], cells: cells.join(EN.board.cellSeparator) };
    return cells.length === 0 ? [] : [new Template(EN.board.cellGroup).fill(group)];
  }
}

export function ArenaDescription({ board, presentation }: ArenaDescriptionProps) {
  const lines = new MapDescription(board).lines();
  const { actors, highlights } = presentation;
  return (
    <figcaption className="visually-hidden">
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
        {actors.map((actor) => (
          <li key={actor.actorId}>{new ActorLine(actor).text()}</li>
        ))}
        {highlights.map((cell) => (
          <li key={`${cell.x},${cell.y}`}>{new HighlightLine(cell).text()}</li>
        ))}
      </ul>
    </figcaption>
  );
}
