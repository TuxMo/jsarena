import type { ApiClient } from "../../../app/api/client";
import "../styles.css";
import { useMemo, useState } from "react";
import { usePages } from "../../../app/remote/page/use-pages";
import EN from "../../../core/ui/locale/en.json";
import { PageHeading } from "../../../core/ui/page-header";
import { DiscoverySelection } from "./discovery-selection";
import { GalleryControls } from "./gallery-controls";
import { GalleryList } from "./gallery-list";
import { GalleryPaging } from "./gallery-paging";
import { GalleryStatus } from "./gallery-status";

export function GalleryBrowser({ client }: { readonly client: ApiClient }) {
  const [selection, setSelection] = useState(DiscoverySelection.defaults);
  const source = useMemo(() => new GalleryPaging(selection.discovery()), [selection]);
  const pages = usePages(client, source);
  return (
    <section className="gallery">
      <header className="gallery-heading">
        <PageHeading title={EN.published.title} />
        <p className="lede">{EN.published.intro}</p>
      </header>
      <GalleryControls selection={selection} change={setSelection} />
      <GalleryList entries={pages.items()} />
      <GalleryStatus pages={pages} filtered={!selection.isDefault()} />
    </section>
  );
}
