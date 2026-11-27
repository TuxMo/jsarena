export class PortraitSize {
  static readonly CHOICE = new PortraitSize(30);
  static readonly ROSTER = new PortraitSize(40);
  static readonly GALLERY_CELL = new PortraitSize(60);
  static readonly GALLERY_ENTRY = new PortraitSize(112);
  static readonly DEFAULT = new PortraitSize(112);
  static readonly BOT_PAGE = new PortraitSize(160);
  private constructor(private readonly side: number) {}
  pixels(): number {
    return this.side;
  }
}
