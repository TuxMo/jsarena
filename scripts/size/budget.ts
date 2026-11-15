import { BudgetCheck } from "./budget/check.ts";
export class Budget {
  private readonly limit: number;
  constructor(limit: number) {
    this.limit = limit;
  }
  check(used: number): BudgetCheck {
    return new BudgetCheck(used, this.limit);
  }
}
