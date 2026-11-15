export class GuestProgram {
  private static readonly TITLE = /^(?:\/\/.*\n)*\n*/;
  constructor(
    private readonly body: string,
    private readonly helpers: string,
  ) {}
  text(): string {
    return this.body.replace(GuestProgram.TITLE, (title) => `${title}${this.helpers}\n`);
  }
}
