import type { GalleryDiscovery } from "../../../core/gallery/discovery";
import { OneOfShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import { GalleryQueryFields } from "./gallery-query-fields";
import type { ItemCursor } from "./item-cursor";
import type { OffsetCursor } from "./offset-cursor";
export type GalleryQuery = GalleryDiscovery & {
  readonly cursor?: ItemCursor | OffsetCursor;
};
export class GalleryQueryShape {
  private static readonly DEFAULTS: GalleryQuery = {
    search: "",
    silhouette: "all",
    ranking: "all",
    sort: "newest",
  };
  private readonly fields = new GalleryQueryFields();
  private readonly shape = new OneOfShape(
    new ExactShape({}),
    new ExactShape(this.fields.cursorOnly()),
    new ExactShape(this.fields.selection()),
    new ExactShape(this.fields.page()),
  );
  parse(candidate: unknown) {
    const parsed = this.shape.parse(candidate);
    return parsed.map((query) => ({ ...GalleryQueryShape.DEFAULTS, ...query }));
  }
}
