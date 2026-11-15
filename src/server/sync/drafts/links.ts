export type LinkData = { readonly draftKey: string; readonly versionId: string };

export class DraftLinks {
  private constructor(private readonly groups: ReadonlyMap<string, readonly string[]>) {}

  static grouping(rows: readonly LinkData[]): DraftLinks {
    const groups = new Map<string, string[]>();
    for (const row of rows) {
      groups.set(row.draftKey, [...(groups.get(row.draftKey) ?? []), row.versionId]);
    }
    return new DraftLinks(groups);
  }

  idsOf(key: string): readonly string[] {
    return this.groups.get(key) ?? [];
  }
}
