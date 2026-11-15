export class TrackedFiles {
  private readonly paths: readonly string[];
  private readonly hidden: readonly string[];
  constructor(paths: readonly string[], hidden: readonly string[]) {
    this.paths = paths;
    this.hidden = hidden;
  }
  ignoredKiro(): string[] {
    return [...this.hidden];
  }
  has(file: string): boolean {
    return this.paths.includes(file);
  }
  hasUnder(prefix: string): boolean {
    return this.paths.some((file) => file.startsWith(prefix));
  }
  missing(required: readonly string[]): string[] {
    return required.filter((file) => !this.has(file));
  }
  matching(pattern: RegExp): string[] {
    return this.paths.filter((file) => pattern.test(file));
  }
}
