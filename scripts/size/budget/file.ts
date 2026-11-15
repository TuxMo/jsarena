import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Budget } from "../budget.ts";
import type { BudgetCheck } from "./check.ts";
export class BudgetFile {
  private static readonly NAME = "size-budget.json";
  private readonly root: string;
  constructor(root: string) {
    this.root = root;
  }
  check(used: number): BudgetCheck {
    return this.budget().check(used);
  }
  private budget(): Budget {
    const limit = this.limit();
    if (!Number.isInteger(limit) || (limit as number) <= 0) {
      throw new Error(`${BudgetFile.NAME} needs landingGzipBytes as a positive whole number`);
    }
    return new Budget(limit as number);
  }
  private limit(): unknown {
    const file = join(this.root, BudgetFile.NAME);
    if (!existsSync(file)) {
      throw new Error(`${BudgetFile.NAME} is missing`);
    }
    const parsed = JSON.parse(readFileSync(file, "utf8")) as { landingGzipBytes?: unknown };
    return parsed.landingGzipBytes;
  }
}
