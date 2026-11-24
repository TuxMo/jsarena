export class PublishIdentity {
  private constructor(
    private readonly displayName: string,
    private readonly summary: string,
  ) {}
  static named(name: string): PublishIdentity {
    return new PublishIdentity(name, "");
  }
  name(): string {
    return this.displayName;
  }
  description(): string {
    return this.summary;
  }
  record() {
    return { displayName: this.displayName, description: this.summary };
  }
  renamed(name: string): PublishIdentity {
    return new PublishIdentity(name, this.summary);
  }
  described(description: string): PublishIdentity {
    return new PublishIdentity(this.displayName, description);
  }
}
