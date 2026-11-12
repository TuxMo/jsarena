import {
  type BoardLayout,
  CELL_KINDS,
  CELL_SYMBOLS,
  type CellKind,
  type Coordinates,
} from "../../contracts/state";

export type PlacedCell = { readonly position: Coordinates; readonly kind: CellKind };

const KIND_BY_SYMBOL: ReadonlyMap<string, CellKind> = new Map([
  [CELL_SYMBOLS.floor, CELL_KINDS.floor],
  [CELL_SYMBOLS.wall, CELL_KINDS.wall],
  [CELL_SYMBOLS.trap, CELL_KINDS.trap],
  [CELL_SYMBOLS.exit, CELL_KINDS.exit],
]);

export class Board {
  readonly #layout: BoardLayout;

  constructor(layout: BoardLayout) {
    this.#layout = layout;
  }

  width(): number {
    return this.#layout.rows[0]?.length ?? 0;
  }

  height(): number {
    return this.#layout.rows.length;
  }

  cellAt(position: Coordinates): CellKind | undefined {
    const symbol = this.#layout.rows[position.y]?.[position.x];
    return symbol === undefined ? undefined : KIND_BY_SYMBOL.get(symbol);
  }

  cells(): CellKind[][] {
    return this.#layout.rows.map(rowKinds);
  }

  placedCells(): PlacedCell[] {
    return this.#layout.rows.flatMap(placedRow);
  }

  positionsOf(kind: CellKind): Coordinates[] {
    const matching = this.placedCells().filter((cell) => cell.kind === kind);
    return matching.map((cell) => cell.position);
  }
}

function rowKinds(row: string): CellKind[] {
  return [...row].map(toKind);
}

function placedRow(row: string, y: number): PlacedCell[] {
  return [...row].map((symbol, x) => ({ position: { x, y }, kind: toKind(symbol) }));
}

function toKind(symbol: string): CellKind {
  const kind = KIND_BY_SYMBOL.get(symbol);
  if (kind === undefined) {
    throw new RangeError(`Unknown board symbol "${symbol}"`);
  }
  return kind;
}
