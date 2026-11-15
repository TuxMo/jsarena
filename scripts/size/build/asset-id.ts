import type { Group } from "./group.ts";
export class AssetId {
  private readonly assetName: string;
  private readonly group: Group;
  constructor(name: string, group: Group) {
    this.assetName = name;
    this.group = group;
  }
  name(): string {
    return this.assetName;
  }
  groupTitle(): string {
    return this.group.title;
  }
  isIn(group: Group): boolean {
    return this.group === group;
  }
  isLanding(): boolean {
    return this.group.isLanding();
  }
  equals(other: AssetId): boolean {
    return this.assetName === other.assetName && this.group === other.group;
  }
  compareTo(other: AssetId): number {
    return this.assetName.localeCompare(other.assetName);
  }
}
