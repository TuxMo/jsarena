import {
  type BoardLayout,
  type CellKindName,
  CellKinds,
  type Coordinates,
} from "../../contracts/state";
export type PlacedCell = { readonly position: Coordinates; readonly kind: CellKindName };
export class Board {
  constructor(private readonly layout: BoardLayout) {}
  width(): number {
    return this.rows()[0]?.length ?? 0;
  }
  height(): number {
    return this.rows().length;
  }
  cellAt(position: Coordinates): CellKindName | undefined {
    const symbol = this.rows()[position.y]?.[position.x];
    return symbol === undefined ? undefined : CellKinds.ALL.nameOf(symbol);
  }
  cells(): CellKindName[][] {
    return this.rows().map((row) => [...row].map((symbol) => this.kindOf(symbol)));
  }
  placedCells(): PlacedCell[] {
    return this.rows().flatMap((row, y) => this.placedRow(row, y));
  }
  positionsOf(kind: CellKindName): Coordinates[] {
    const matching = this.placedCells().filter((cell) => cell.kind === kind);
    return matching.map((cell) => cell.position);
  }
  private rows(): readonly string[] {
    return this.layout.rows;
  }
  private placedRow(row: string, y: number): PlacedCell[] {
    return [...row].map((symbol, x) => ({ position: { x, y }, kind: this.kindOf(symbol) }));
  }
  private kindOf(symbol: string): CellKindName {
    const kind = CellKinds.ALL.nameOf(symbol);
    if (kind === undefined) {
      throw new RangeError(`Unknown board symbol "${symbol}"`);
    }
    return kind;
  }
}
