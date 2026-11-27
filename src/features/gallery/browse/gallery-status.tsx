import type { GalleryEntry, GalleryPage } from "../../../app/api/endpoints/listings";
import type { Paged } from "../../../app/remote/page/paged";
import { Loading } from "../../../app/shell/loading";
import EN from "../../../core/ui/locale/en.json";
import { LoadFailure } from "../entry/load-failure";

export type GalleryPages = Paged<GalleryPage, GalleryEntry>;

export type GalleryStatusProps = { readonly pages: GalleryPages; readonly filtered: boolean };

export function GalleryStatus({ pages, filtered }: GalleryStatusProps) {
  const remote = pages.remote();
  return (
    <>
      {remote.show({
        loading: () => <Loading text={EN.published.loading} />,
        failed: (failure) => (
          <LoadFailure
            summary={EN.published.loadFailed}
            failure={failure}
            onRetry={() => pages.loadNext()}
          />
        ),
        ready: () => <GalleryFooter pages={pages} filtered={filtered} />,
      })}
    </>
  );
}

export function GalleryFooter({ pages, filtered }: GalleryStatusProps) {
  return (
    <>
      {pages.footer({
        more: () => <MoreButton onMore={() => pages.loadNext()} />,
        empty: () => <GalleryEmpty filtered={filtered} />,
        end: () => null,
      })}
    </>
  );
}

export function GalleryEmpty({ filtered }: { readonly filtered: boolean }) {
  return <p className="notice">{filtered ? EN.published.noMatches : EN.published.empty}</p>;
}

export function MoreButton({ onMore }: { readonly onMore: () => void }) {
  return (
    <button type="button" className="gallery-more" onClick={onMore}>
      {EN.published.loadMore}
    </button>
  );
}
