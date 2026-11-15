export class GalleryPath {
  static readonly ITEMS = new GalleryPath("/api/published");
  static readonly ITEM = new GalleryPath("/api/published/:id");
  private constructor(private readonly path: string) {}
  text(): string {
    return this.path;
  }
}
