import { Link } from "react-router";
import type { GalleryEntry as Entry } from "../../../app/api/endpoints/listings";
import { AppRoute } from "../../../app/routes/app-route";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { PortraitSize } from "../../../core/ui/portrait-size";
import { Template } from "../../../core/ui/text/template";
import { FirstPublished } from "../entry/first-published";
import { ForkNote } from "../entry/fork-note";

export function GalleryEntry({ entry }: { readonly entry: Entry }) {
  const { id, displayName, appearance, ownerHandle } = entry;
  return (
    <li className="gallery-entry card">
      <div className="gallery-entry-portrait">
        <MonsterPortrait
          appearance={appearance}
          name={displayName}
          size={PortraitSize.GALLERY_ENTRY.pixels()}
        />
      </div>
      <div className="gallery-entry-copy">
        <span className="gallery-status-label" data-ranked={entry.ranked}>
          {entry.ranked ? EN.published.ranked : EN.published.unranked}
        </span>
        <h2>{displayName}</h2>
        <p className="gallery-owner">
          {new Template(EN.published.by).fill({ handle: ownerHandle })}
        </p>
        {entry.description ? <p className="gallery-description">{entry.description}</p> : null}
        <p className="gallery-rating">
          {new Template(EN.published.rating).fill({ rating: entry.rating })}
        </p>
        {entry.ranked ? (
          <p className="gallery-record">
            {new Template(EN.published.verifiedRecord).fill({
              wins: entry.verifiedWins,
              matches: entry.verifiedMatches,
            })}
          </p>
        ) : null}
        <div className="gallery-entry-meta">
          <FirstPublished at={entry.firstPublishedAt} />
          <ForkNote forkedFrom={entry.forkedFrom} />
        </div>
        <Link className="gallery-open" to={AppRoute.GALLERY.encodedChild(id)}>
          <span aria-hidden="true">View bot</span>
          <span className="visually-hidden">
            {new Template(EN.published.open).fill({ name: displayName })}
          </span>
        </Link>
      </div>
    </li>
  );
}
