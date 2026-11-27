import type { Dispatch, SetStateAction } from "react";
import EN from "../../../core/ui/locale/en.json";
import type { DiscoverySelection } from "./discovery-selection";

export type GalleryControlsProps = {
  readonly selection: DiscoverySelection;
  readonly change: Dispatch<SetStateAction<DiscoverySelection>>;
};
export function GalleryControls({ selection, change }: GalleryControlsProps) {
  const value = selection.discovery();
  return (
    <fieldset className="gallery-controls">
      <legend>{EN.published.controls}</legend>
      <label>
        {EN.published.search}
        <input
          type="search"
          placeholder={EN.published.search}
          value={value.search}
          maxLength={100}
          onChange={(event) => {
            const target = event.currentTarget;
            const search = target.value;
            change((current) => current.searching(search));
          }}
        />
      </label>
      <label>
        {EN.published.silhouette}
        <select
          value={value.silhouette}
          onChange={(event) => {
            const target = event.currentTarget;
            change((current) => {
              const silhouette = target.value as typeof value.silhouette;
              return current.showing(silhouette);
            });
          }}
        >
          <option value="all">All silhouettes</option>
          <option value="skeleton">Skeleton</option>
          <option value="ghost">Ghost</option>
          <option value="blob">Blob</option>
          <option value="imp">Imp</option>
        </select>
      </label>
      <label>
        {EN.published.ranking}
        <select
          value={value.ranking}
          onChange={(event) => {
            const target = event.currentTarget;
            change((current) => {
              const ranking = target.value as typeof value.ranking;
              return current.ranking(ranking);
            });
          }}
        >
          <option value="all">All statuses</option>
          <option value="ranked">Ranked</option>
          <option value="unranked">Unranked</option>
        </select>
      </label>
      <label>
        {EN.published.sort}
        <select
          value={value.sort}
          onChange={(event) => {
            const target = event.currentTarget;
            change((current) => {
              const sort = target.value as typeof value.sort;
              return current.sorting(sort);
            });
          }}
        >
          <option value="newest">Newest</option>
          <option value="rating">Highest rated</option>
          <option value="wins">Most wins</option>
          <option value="played">Most played</option>
        </select>
      </label>
    </fieldset>
  );
}
