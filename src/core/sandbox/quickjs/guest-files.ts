export class GuestFile {
  static readonly STRATEGY = new GuestFile("strategy.js");
  static readonly PRELUDE = new GuestFile("jsarena-prelude.js");
  static readonly HOST = new GuestFile("jsarena-host.js");
  private constructor(readonly name: string) {}
  owns(fileName: unknown): boolean {
    return fileName === this.name;
  }
}
