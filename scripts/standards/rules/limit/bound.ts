import type { Finding } from "../../report/violation.ts";
export class Bound {
  private readonly id: string;
  private readonly maximum: number;
  constructor(id: string, maximum: number) {
    this.id = id;
    this.maximum = maximum;
  }
  allows(amount: number): boolean {
    return amount <= this.maximum;
  }
  finding(amount: number, unit: string): Finding {
    return { rule: this.id, message: `${amount} ${unit}; the limit is ${this.maximum}` };
  }
}
