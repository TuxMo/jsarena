import type { GalleryDiscovery } from "../../../core/gallery/discovery";
import type { ApiPath } from "./path";

export class GalleryQueryPath {
  constructor(
    private readonly path: ApiPath,
    private readonly discovery: GalleryDiscovery,
  ) {}
  at(cursor: string | undefined): string {
    const parameters = new URLSearchParams(this.discovery);
    this.addCursor(parameters, cursor);
    return `${this.path.child()}?${parameters.toString()}`;
  }
  private addCursor(parameters: URLSearchParams, cursor: string | undefined): void {
    if (cursor !== undefined) {
      parameters.set("cursor", cursor);
    }
  }
}
