import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";

export class GalleryRanking<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly ALL = new GalleryRanking("all");
  static readonly RANKED = new GalleryRanking("ranked");
  static readonly UNRANKED = new GalleryRanking("unranked");
}
export type GalleryRankingName =
  | typeof GalleryRanking.ALL.name
  | typeof GalleryRanking.RANKED.name
  | typeof GalleryRanking.UNRANKED.name;
export class GalleryRankings extends Vocabulary<GalleryRanking<GalleryRankingName>> {
  static readonly OPTIONS = new GalleryRankings([
    GalleryRanking.ALL,
    GalleryRanking.RANKED,
    GalleryRanking.UNRANKED,
  ]);
}
export class GallerySort<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly NEWEST = new GallerySort("newest");
  static readonly RATING = new GallerySort("rating");
  static readonly WINS = new GallerySort("wins");
  static readonly PLAYED = new GallerySort("played");
}
export type GallerySortName =
  | typeof GallerySort.NEWEST.name
  | typeof GallerySort.RATING.name
  | typeof GallerySort.WINS.name
  | typeof GallerySort.PLAYED.name;
export class GallerySorts extends Vocabulary<GallerySort<GallerySortName>> {
  static readonly OPTIONS = new GallerySorts([
    GallerySort.NEWEST,
    GallerySort.RATING,
    GallerySort.WINS,
    GallerySort.PLAYED,
  ]);
}
export class GallerySilhouette<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly ALL = new GallerySilhouette("all");
  static readonly SKELETON = new GallerySilhouette("skeleton");
  static readonly GHOST = new GallerySilhouette("ghost");
  static readonly BLOB = new GallerySilhouette("blob");
  static readonly IMP = new GallerySilhouette("imp");
}
export type GallerySilhouetteName =
  | typeof GallerySilhouette.ALL.name
  | typeof GallerySilhouette.SKELETON.name
  | typeof GallerySilhouette.GHOST.name
  | typeof GallerySilhouette.BLOB.name
  | typeof GallerySilhouette.IMP.name;
export class GallerySilhouettes extends Vocabulary<GallerySilhouette<GallerySilhouetteName>> {
  static readonly OPTIONS = new GallerySilhouettes([
    GallerySilhouette.ALL,
    GallerySilhouette.SKELETON,
    GallerySilhouette.GHOST,
    GallerySilhouette.BLOB,
    GallerySilhouette.IMP,
  ]);
}
export type GalleryDiscovery = {
  readonly search: string;
  readonly silhouette: GallerySilhouetteName;
  readonly ranking: GalleryRankingName;
  readonly sort: GallerySortName;
};
