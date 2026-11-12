import { type BoardLayout, CELL_KINDS } from "../../contracts/state";
import { Board } from "../../engine/space/board";
import type { Presentation } from "../../renderer/presentation";
import { EN } from "../locale/en";
import { describeActor, describeHighlight, uiText } from "../text";

const LANDMARKS = [CELL_KINDS.exit, CELL_KINDS.trap, CELL_KINDS.wall] as const;

export type ArenaDescriptionProps = {
  readonly board: BoardLayout;
  readonly presentation: Presentation;
};

export function ArenaDescription({ board, presentation }: ArenaDescriptionProps) {
  return (
    <figcaption className="visually-hidden">
      <ul>
        {describeMap(board).map((line) => (
          <li key={line}>{line}</li>
        ))}
        {presentation.actors.map((actor) => (
          <li key={actor.actorId}>{describeActor(actor)}</li>
        ))}
        {presentation.highlights.map((cell) => (
          <li key={`${cell.x},${cell.y}`}>{describeHighlight(cell)}</li>
        ))}
      </ul>
    </figcaption>
  );
}

function describeMap(layout: BoardLayout): string[] {
  const board = new Board(layout);
  const size = uiText(EN.board.size, { width: board.width(), height: board.height() });
  return [size, ...LANDMARKS.flatMap((kind) => landmarkLine(board, kind))];
}

function landmarkLine(board: Board, kind: (typeof LANDMARKS)[number]): string[] {
  const cells = board.positionsOf(kind).map((cell) => uiText(EN.board.cell, cell));
  const group = { kind: EN.board.cellKinds[kind], cells: cells.join(EN.board.cellSeparator) };
  return cells.length === 0 ? [] : [uiText(EN.board.cellGroup, group)];
}
