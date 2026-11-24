import type { ApiClient } from "../../../app/api/client";
import "../styles.css";
import { usePages } from "../../../app/remote/page/use-pages";
import EN from "../../../core/ui/locale/en.json";
import { PageHeading } from "../../../core/ui/page-header";
import { GalleryList } from "./gallery-list";
import { GalleryPaging } from "./gallery-paging";
import { GalleryStatus } from "./gallery-status";

export function GalleryBrowser({ client }: { readonly client: ApiClient }) {
  const pages = usePages(client, GalleryPaging.API);
  return (
    <section className="gallery">
      <header className="gallery-heading">
        <PageHeading title={EN.published.title} />
        <p className="lede">{EN.published.intro}</p>
      </header>
      <GalleryList entries={pages.items()} />
      <GalleryStatus pages={pages} />
    </section>
  );
}
