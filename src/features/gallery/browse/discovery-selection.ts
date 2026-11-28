import type {
  GalleryDiscovery,
  GalleryRankingName,
  GallerySilhouetteName,
  GallerySortName,
} from "../../../core/gallery/discovery";

export class DiscoverySelection {
  private constructor(private readonly value: GalleryDiscovery) {}
  static defaults(): DiscoverySelection {
    return new DiscoverySelection({
      search: "",
      silhouette: "all",
      ranking: "all",
      sort: "newest",
    });
  }
  discovery(): GalleryDiscovery {
    return this.value;
  }
  silhouette(): GallerySilhouetteName {
    return this.value.silhouette;
  }
  isDefault(): boolean {
    const { search, silhouette, ranking, sort } = this.value;
    return search === "" && silhouette === "all" && ranking === "all" && sort === "newest";
  }
  searching(search: string): DiscoverySelection {
    return this.with({ search });
  }
  showing(silhouette: GallerySilhouetteName): DiscoverySelection {
    return this.with({ silhouette });
  }
  ranking(ranking: GalleryRankingName): DiscoverySelection {
    return this.with({ ranking });
  }
  sorting(sort: GallerySortName): DiscoverySelection {
    return this.with({ sort });
  }
  private with(change: Partial<GalleryDiscovery>): DiscoverySelection {
    return new DiscoverySelection({ ...this.value, ...change });
  }
}
