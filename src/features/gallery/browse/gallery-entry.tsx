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
      <MonsterPortrait
        appearance={appearance}
        name={displayName}
        size={PortraitSize.GALLERY_ENTRY.pixels()}
      />
      <h2>{displayName}</h2>
      {entry.description ? <p>{entry.description}</p> : null}
      <p>{new Template(EN.published.by).fill({ handle: ownerHandle })}</p>
      <FirstPublished at={entry.firstPublishedAt} />
      <ForkNote forkedFrom={entry.forkedFrom} />
      <Link to={AppRoute.GALLERY.encodedChild(id)}>
        {new Template(EN.published.open).fill({ name: displayName })}
      </Link>
    </li>
  );
}
