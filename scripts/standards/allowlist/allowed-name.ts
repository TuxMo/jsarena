export interface AllowedNameEntry {
  readonly path: string;
  readonly name: string;
}

export class AllowedName {
  private readonly path: RegExp;
  private readonly name: RegExp;

  constructor(entry: AllowedNameEntry) {
    this.path = new RegExp(entry.path);
    this.name = new RegExp(entry.name);
  }

  matches(path: string, name: string): boolean {
    return this.path.test(path) && this.name.test(name);
  }
}
