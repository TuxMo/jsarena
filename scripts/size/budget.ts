import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type BudgetCheck = {
  readonly used: number;
  readonly limit: number;
  readonly within: boolean;
  readonly percent: number;
};

const BUDGET_FILE = "size-budget.json";

const WHOLE = 100;

export function readBudget(root: string): number {
  const file = join(root, BUDGET_FILE);
  if (!existsSync(file)) {
    throw new Error(`${BUDGET_FILE} is missing`);
  }
  const { landingGzipBytes } = JSON.parse(readFileSync(file, "utf8")) as {
    landingGzipBytes?: unknown;
  };
  if (!Number.isInteger(landingGzipBytes) || (landingGzipBytes as number) <= 0) {
    throw new Error(`${BUDGET_FILE} needs landingGzipBytes as a positive whole number`);
  }
  return landingGzipBytes as number;
}

export function checkBudget(used: number, limit: number): BudgetCheck {
  return { used, limit, within: used <= limit, percent: Math.round((used / limit) * WHOLE) };
}
