import type { ReactNode } from "react";
import type { LeaderboardPage, OwnRanking, RankedEntry } from "../../app/api/endpoints/listings";
import type { Paged } from "../../app/remote/page/paged";
import type { Remote, RemoteViews } from "../../app/remote/remote";
export class Board {
  constructor(private readonly paged: Paged<LeaderboardPage, RankedEntry>) {}
  hasRows(): boolean {
    return this.paged.items().length > 0;
  }
  rows(): readonly RankedEntry[] {
    return this.paged.items();
  }
  own(): readonly OwnRanking[] | undefined {
    const latest = this.paged.latest();
    return latest?.mine;
  }
  hasMore(): boolean {
    return this.paged.hasMore();
  }
  loadNext(): void {
    this.paged.loadNext();
  }
  show(views: RemoteViews<undefined>): ReactNode {
    const remote: Remote<undefined> = this.paged.remote();
    return remote.show(views);
  }
}
