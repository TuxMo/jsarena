import type { GalleryEntry, GalleryPage } from "../../../app/api/endpoints/listings";
import type { Paged } from "../../../app/remote/page/paged";
import { Loading } from "../../../app/shell/loading";
import EN from "../../../core/ui/locale/en.json";
import { LoadFailure } from "../entry/load-failure";

export type GalleryPages = Paged<GalleryPage, GalleryEntry>;

export type GalleryStatusProps = { readonly pages: GalleryPages };

export function GalleryStatus({ pages }: GalleryStatusProps) {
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
        ready: () => <GalleryFooter pages={pages} />,
      })}
    </>
  );
}

export function GalleryFooter({ pages }: GalleryStatusProps) {
  return (
    <>
      {pages.footer({
        more: () => <MoreButton onMore={() => pages.loadNext()} />,
        empty: () => <p className="notice">{EN.published.empty}</p>,
        end: () => null,
      })}
    </>
  );
}

export function MoreButton({ onMore }: { readonly onMore: () => void }) {
  return (
    <button type="button" onClick={onMore}>
      {EN.published.loadMore}
    </button>
  );
}
