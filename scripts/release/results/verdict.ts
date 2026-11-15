export class Verdict {
  readonly passed: boolean;
  readonly detail: string;
  constructor(passed: boolean, detail: string) {
    this.passed = passed;
    this.detail = detail;
  }
  label(): string {
    return this.passed ? "PASS" : "FAIL";
  }
}
