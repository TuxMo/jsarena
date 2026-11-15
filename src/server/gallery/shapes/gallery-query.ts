import { OneOfShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import { type ItemCursor, ItemCursorShape } from "./item-cursor";
export type GalleryQuery = { readonly cursor?: ItemCursor };
export class GalleryQueryShape {
  private readonly shape = new OneOfShape<[GalleryQuery, GalleryQuery]>(
    new ExactShape({}),
    new ExactShape({ cursor: new ItemCursorShape() }),
  );
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
