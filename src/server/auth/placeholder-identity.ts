export class PlaceholderIdentity {
  static readonly PLAYER = new PlaceholderIdentity("player", "players.invalid");

  private constructor(
    private readonly displayName: string,
    private readonly emailDomain: string,
  ) {}

  name(): string {
    return this.displayName;
  }

  emailFor(local: string): string {
    return `${local}@${this.emailDomain}`;
  }
}
