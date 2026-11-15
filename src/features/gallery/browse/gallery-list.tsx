import type { GalleryEntry as Entry } from "../../../app/api/endpoints/listings";
import EN from "../../../core/ui/locale/en.json";
import { GalleryEntry } from "./gallery-entry";

export function GalleryList({ entries }: { readonly entries: readonly Entry[] }) {
  if (entries.length === 0) {
    return null;
  }
  return (
    <ul className="gallery-grid" aria-label={EN.published.list}>
      {entries.map((entry) => (
        <GalleryEntry key={entry.id} entry={entry} />
      ))}
    </ul>
  );
}
