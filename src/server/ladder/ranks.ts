type RankedItem = { readonly itemId: string; readonly rank: number };

export class LadderRanks {
  private readonly ranks: ReadonlyMap<string, number>;

  constructor(rows: readonly RankedItem[]) {
    this.ranks = new Map(rows.map((row) => [row.itemId, row.rank]));
  }

  of(itemId: string): number | null {
    return this.ranks.get(itemId) ?? null;
  }
}
