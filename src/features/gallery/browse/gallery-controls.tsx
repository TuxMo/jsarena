import { type Dispatch, type SetStateAction, useId } from "react";
import { AppearanceLook } from "../../../core/appearance/customization/look";
import { AppearanceGenerator } from "../../../core/appearance/generator";
import {
  GallerySilhouette,
  type GallerySilhouetteName,
  GallerySilhouettes,
} from "../../../core/gallery/discovery";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { GallerySeeds } from "../gallery-seeds";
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
      <GallerySilhouetteChoices selection={selection} change={change} />
    </fieldset>
  );
}

export function GallerySilhouetteChoices({ selection, change }: GalleryControlsProps) {
  const name = useId();
  const value = selection.silhouette();
  const previews = new GallerySilhouettePreviews();
  const choices = previews.names();
  return (
    <div
      className="gallery-silhouettes"
      role="radiogroup"
      aria-label={EN.published.visualSilhouettes}
    >
      {choices.map((choice) => (
        <label key={choice}>
          <input
            type="radio"
            name={name}
            value={choice}
            checked={choice === value}
            onChange={() => change((current) => current.showing(choice))}
            aria-label={choice}
          />
          <SilhouettePreview choice={choice} previews={previews} />
        </label>
      ))}
    </div>
  );
}

export function SilhouettePreview({
  choice,
  previews,
}: {
  readonly choice: GallerySilhouetteName;
  readonly previews: GallerySilhouettePreviews;
}) {
  if (choice === GallerySilhouette.ALL.name) {
    return <span className="gallery-all-silhouettes" aria-hidden="true" />;
  }
  return (
    <span aria-hidden="true">
      <MonsterPortrait appearance={previews.appearance(choice)} name={choice} size={40} />
    </span>
  );
}

export class GallerySilhouettePreviews {
  private readonly look: AppearanceLook;
  constructor() {
    const seeds = GallerySeeds.STANDARD;
    const [seed] = seeds.list();
    const generator = AppearanceGenerator.CURRENT;
    this.look = new AppearanceLook(generator.create(seed as number));
  }
  names(): GallerySilhouetteName[] {
    const options = GallerySilhouettes.OPTIONS;
    return options.names();
  }
  appearance(choice: Exclude<GallerySilhouetteName, "all">) {
    const changed = this.look.withSilhouette(choice);
    return changed.identity();
  }
}
