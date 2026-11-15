import type { Declared } from "../syntax/module/module-values.ts";
import { TableProof } from "./proof/table-proof.ts";
export interface TablesEntry {
  readonly path: string;
}
export class Tables {
  private readonly path: RegExp;
  private readonly proof = new TableProof();
  constructor(entry: TablesEntry) {
    this.path = new RegExp(entry.path);
  }
  permits(path: string, declared: Declared): boolean {
    return this.path.test(path) && this.proof.holds(declared.node);
  }
}
