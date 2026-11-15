import { Link } from "react-router";
import type { GalleryEntry } from "../../../app/api/endpoints/listings";
import { AppRoute } from "../../../app/routes/app-route";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export type ForkNoteProps = { readonly forkedFrom: GalleryEntry["forkedFrom"] };

export type ForkLinkProps = { readonly link: { readonly itemId: string; readonly handle: string } };

export function ForkLink({ link }: ForkLinkProps) {
  const { itemId, handle } = link;
  return (
    <p className="fork-note">
      <Link to={AppRoute.GALLERY.encodedChild(itemId)}>
        {new Template(EN.published.forkedFrom).fill({ handle })}
      </Link>
    </p>
  );
}

export function ForkNote({ forkedFrom }: ForkNoteProps) {
  if (forkedFrom === null) {
    return null;
  }
  if ("unavailable" in forkedFrom) {
    return <p className="fork-note">{EN.published.forkUnavailable}</p>;
  }
  return <ForkLink link={forkedFrom.link} />;
}
