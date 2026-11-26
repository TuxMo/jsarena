import { ParityEnforcement } from "./enforcement/parity-enforcement.ts";

export class ParityCli {
  private readonly root: string;
  constructor(root: string) {
    this.root = root;
  }

  run(): number {
    const enforcement = new ParityEnforcement(this.root);
    const violations = enforcement.violations();
    if (violations.length === 0) {
      return 0;
    }
    return this.refused(violations);
  }

  private refused(violations: readonly string[]): number {
    process.stderr.write(`${violations.join("\n")}\n`);
    return 1;
  }
}
