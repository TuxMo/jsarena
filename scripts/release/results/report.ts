import type { CheckResult } from "./result.ts";
export class ReleaseReport {
  private static readonly WRITING_COMMANDS =
    "Run separately before releasing: pnpm quality, pnpm build, pnpm e2e.";
  private static readonly MANUAL_REVIEW =
    "Manual review still required: originality, licensing, real Kiro use, eligibility, public access, documentation quality, and video accuracy.";
  private readonly results: readonly CheckResult[];
  constructor(results: readonly CheckResult[]) {
    this.results = results;
  }
  lines(): string[] {
    const reminders = ["", ReleaseReport.WRITING_COMMANDS, ReleaseReport.MANUAL_REVIEW];
    return [...this.results.map((result) => result.line()), ...reminders];
  }
  passed(): boolean {
    return this.results.every((result) => result.isPassed());
  }
  text(): string {
    return `${this.lines().join("\n")}\n`;
  }
  exitCode(): number {
    return this.passed() ? 0 : 1;
  }
}
