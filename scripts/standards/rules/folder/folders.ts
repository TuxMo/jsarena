import { posix } from "node:path";

export interface Folder {
  readonly lead: string;
  readonly size: number;
}

export class Folders {
  private readonly entries: ReadonlyMap<string, Folder>;
  constructor(entries: ReadonlyMap<string, Folder>) {
    this.entries = entries;
  }
  sizeLedBy(path: string): number {
    const folder = this.entries.get(posix.dirname(path));
    return folder?.lead === path ? folder.size : 0;
  }
}
