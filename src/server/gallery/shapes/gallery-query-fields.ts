import { Silhouettes } from "../../../core/appearance/silhouette";
import { GalleryRankings, GallerySorts } from "../../../core/gallery/discovery";
import { ByteSize } from "../../../core/limits/byte-size";
import { LiteralShape, OneOfShape } from "../../../core/shape/collections";
import { StringShape } from "../../../core/shape/text";
import { ItemCursorShape } from "./item-cursor";
import { OffsetCursorShape } from "./offset-cursor";

export class GalleryQueryFields {
  private readonly search = new StringShape(ByteSize.bytes(400));
  private readonly cursor = new OneOfShape(new ItemCursorShape(), new OffsetCursorShape());
  selection() {
    return {
      search: this.search,
      silhouette: new LiteralShape("all", ...Silhouettes.ALL.names()),
      ranking: new LiteralShape(...GalleryRankings.OPTIONS.names()),
      sort: new LiteralShape(...GallerySorts.OPTIONS.names()),
    };
  }
  page() {
    return { ...this.selection(), cursor: this.cursor };
  }
  cursorOnly() {
    return { cursor: this.cursor };
  }
}
