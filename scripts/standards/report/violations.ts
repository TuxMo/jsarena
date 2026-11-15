import type { Violation } from "./violation.ts";

export class Violations {
  private readonly items: readonly Violation[];

  constructor(items: readonly Violation[]) {
    this.items = items;
  }

  static merge(groups: readonly Violations[]): Violations {
    return new Violations(groups.flatMap((group) => group.items));
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  lines(): string[] {
    const ordered = this.items.toSorted((first, second) => first.compareTo(second));
    return ordered.map((item) => item.describe());
  }

  render(): string {
    const lines = this.lines().map((line) => `${line}\n`);
    return lines.join("");
  }
}
