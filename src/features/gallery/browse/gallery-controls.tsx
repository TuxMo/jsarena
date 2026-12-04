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
import { SelectMenu } from "../../../core/ui/select/select-menu";
import { GallerySeeds } from "../gallery-seeds";
import type { DiscoverySelection } from "./discovery-selection";

export type GalleryControlsProps = {
  readonly selection: DiscoverySelection;
  readonly change: Dispatch<SetStateAction<DiscoverySelection>>;
};
export function GalleryControls({ selection, change }: GalleryControlsProps) {
  const value = selection.discovery();
  const silhouettes = new MenuOptions([
    { value: "all", label: "All silhouettes" },
    { value: "skeleton", label: "Skeleton" },
    { value: "ghost", label: "Ghost" },
    { value: "blob", label: "Blob" },
    { value: "imp", label: "Imp" },
  ]).values();
  const rankings = new MenuOptions([
    { value: "all", label: "All statuses" },
    { value: "ranked", label: "Ranked" },
    { value: "unranked", label: "Unranked" },
  ]).values();
  const sorts = new MenuOptions([
    { value: "newest", label: "Newest" },
    { value: "rating", label: "Highest rated" },
    { value: "wins", label: "Most wins" },
    { value: "played", label: "Most played" },
  ]).values();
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
      <DiscoveryMenu
        label={EN.published.silhouette}
        value={value.silhouette}
        options={silhouettes}
        onChange={(silhouette) =>
          change((current) => current.showing(silhouette as typeof value.silhouette))
        }
      />
      <DiscoveryMenu
        label={EN.published.ranking}
        value={value.ranking}
        options={rankings}
        onChange={(ranking) =>
          change((current) => current.ranking(ranking as typeof value.ranking))
        }
      />
      <DiscoveryMenu
        label={EN.published.sort}
        value={value.sort}
        options={sorts}
        onChange={(sort) => change((current) => current.sorting(sort as typeof value.sort))}
      />
      <GallerySilhouetteChoices selection={selection} change={change} />
    </fieldset>
  );
}

export class MenuOptions {
  constructor(
    private readonly options: readonly { readonly value: string; readonly label: string }[],
  ) {}
  values() {
    return this.options;
  }
}

type DiscoveryMenuProps = {
  readonly label: string;
  readonly value: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly onChange: (value: string) => void;
};
export function DiscoveryMenu(props: DiscoveryMenuProps) {
  return (
    <div className="field">
      <span>{props.label}</span>
      <SelectMenu {...props} />
    </div>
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
