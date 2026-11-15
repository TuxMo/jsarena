import { Link } from "react-router";
import { AppRoute } from "../../../app/routes/app-route";
import EN from "../../../core/ui/locale/en.json";
import type { PublishState } from "./state";

export function PublishedNotice({ itemId }: { readonly itemId: string }) {
  return (
    <p role="status">
      {EN.published.published}{" "}
      <Link to={AppRoute.GALLERY.encodedChild(itemId)}>{EN.published.viewPublished}</Link>
    </p>
  );
}

export function PublishOutcome({ state }: { readonly state: PublishState }) {
  return (
    <>
      {state.show({
        idle: () => null,
        working: () => <p role="status">{EN.published.publishing}</p>,
        done: (result) =>
          result.show({
            published: (itemId) => <PublishedNotice itemId={itemId} />,
            rejected: (message) => <p role="alert">{message}</p>,
          }),
      })}
    </>
  );
}
