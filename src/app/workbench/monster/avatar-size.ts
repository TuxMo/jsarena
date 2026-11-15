export class AvatarSize {
  static readonly STANDARD = new AvatarSize(40);
  private constructor(private readonly side: number) {}
  pixels(): number {
    return this.side;
  }
}
