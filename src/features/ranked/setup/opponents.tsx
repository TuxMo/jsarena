import { useMemo } from "react";
import type { ApiClient } from "../../../app/api/client";
import { type GalleryEntry, GalleryListing } from "../../../app/api/endpoints/listings";
import { RemoteState } from "../../../app/remote/remote-state";
import { useRemote } from "../../../app/remote/use-remote";
import EN from "../../../core/ui/locale/en.json";
import { ChooseOpponent } from "./choose-opponent";
import type { OwnItem } from "./options";

export type OpponentsProps = {
  readonly client: ApiClient;
  readonly handle: string | undefined;
  readonly own: OwnItem;
};
export function Opponents({ client, handle, own }: OpponentsProps) {
  const firstPage = useMemo(() => GalleryListing.API.page(undefined), []);
  const loaded = useRemote(client, firstPage);
  const rivals = new Rivals(handle);
  return (
    <RemoteState
      remote={loaded.remote()}
      retry={() => loaded.retry()}
      loadingText={EN.ranked.loadingOpponents}
    >
      {(listing) => (
        <ChooseOpponent client={client} own={own} entries={rivals.among(listing.items)} />
      )}
    </RemoteState>
  );
}

export class Rivals {
  constructor(private readonly handle: string | undefined) {}

  among(entries: readonly GalleryEntry[]): readonly GalleryEntry[] {
    return entries.filter((entry) => entry.ownerHandle !== this.handle);
  }
}
