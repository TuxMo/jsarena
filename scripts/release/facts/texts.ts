export class RepositoryTexts {
  private readonly contents: ReadonlyMap<string, string>;
  private readonly scripts: Readonly<Record<string, string>>;
  constructor(contents: ReadonlyMap<string, string>, scripts: Readonly<Record<string, string>>) {
    this.contents = contents;
    this.scripts = scripts;
  }
  textOf(path: string): string {
    return this.contents.get(path) ?? "";
  }
  pathsMatching(pattern: RegExp): string[] {
    const matching = [...this.contents].filter(([, text]) => pattern.test(text));
    return matching.map(([path]) => path);
  }
  scriptNamed(name: string): string | undefined {
    return this.scripts[name];
  }
}
