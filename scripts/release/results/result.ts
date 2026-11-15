import { Verdict } from "./verdict.ts";
export class CheckResult {
  readonly name: string;
  private readonly verdict: Verdict;
  constructor(name: string, verdict: Verdict) {
    this.name = name;
    this.verdict = verdict;
  }
  static passed(name: string, detail: string): CheckResult {
    return new CheckResult(name, new Verdict(true, detail));
  }
  static failed(name: string, detail: string): CheckResult {
    return new CheckResult(name, new Verdict(false, detail));
  }
  isPassed(): boolean {
    return this.verdict.passed;
  }
  detail(): string {
    return this.verdict.detail;
  }
  line(): string {
    return `${this.verdict.label()}  ${this.name}  ${this.verdict.detail}`;
  }
}
