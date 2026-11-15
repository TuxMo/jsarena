export interface EntryPointsEntry {
  readonly path: string;
}

export class EntryPoints {
  private readonly path: RegExp;
  constructor(entry: EntryPointsEntry) {
    this.path = new RegExp(entry.path);
  }
  permits(path: string): boolean {
    return this.path.test(path);
  }
}
