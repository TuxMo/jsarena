export class MainRegion {
  static readonly SHELL = new MainRegion("main");
  private constructor(private readonly identifier: string) {}
  id(): string {
    return this.identifier;
  }
  anchor(): string {
    return `#${this.identifier}`;
  }
}
