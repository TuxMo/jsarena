import { SpecifierPath } from "./rules/specifier-path.ts";
import { SourceText } from "./source-text.ts";
import type { Violation } from "./violation.ts";
export class SourceFile {
  private readonly path: string;
  private readonly text: string;
  constructor(path: string, text: string) {
    this.path = path;
    this.text = text;
  }
  isIn(folder: string): boolean {
    return this.path.startsWith(folder);
  }
  imports(): string[] {
    return new SourceText(this.text).imports();
  }
  importTargets(): string[] {
    return this.imports().map((name) => new SpecifierPath(this.path, name).resolved());
  }
  importsMatch(pattern: RegExp): boolean {
    return this.imports().some((name) => pattern.test(name));
  }
  targetsMatch(pattern: RegExp): boolean {
    return this.importTargets().some((target) => pattern.test(target));
  }
  code(): string {
    return new SourceText(this.text).withoutLiterals();
  }
  contains(pattern: RegExp): boolean {
    return pattern.test(this.text);
  }
  violation(rule: string): Violation {
    return { file: this.path, rule };
  }
}
