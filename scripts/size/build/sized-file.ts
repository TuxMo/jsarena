import type { AssetId } from "./asset-id.ts";
import type { AssetSize } from "./asset-size.ts";
import type { Group } from "./group.ts";
export class SizedFile {
  private readonly id: AssetId;
  private readonly size: AssetSize;
  constructor(id: AssetId, size: AssetSize) {
    this.id = id;
    this.size = size;
  }
  name(): string {
    return this.id.name();
  }
  groupTitle(): string {
    return this.id.groupTitle();
  }
  isIn(group: Group): boolean {
    return this.id.isIn(group);
  }
  isLanding(): boolean {
    return this.id.isLanding();
  }
  rawBytes(): number {
    return this.size.rawBytes();
  }
  gzipBytes(): number {
    return this.size.gzipBytes();
  }
  sameAs(other: SizedFile): boolean {
    return this.id.equals(other.id);
  }
  compareTo(other: SizedFile): number {
    return this.id.compareTo(other.id);
  }
}
