import type { AccountId } from "../../core/identity/account-id";
import { type LadderEntry, LadderPosition } from "../../core/ladder/position";
import type { LadderPages } from "../ladder/pages";
import type { LadderStandings } from "../ladder/standings";
import type { Page } from "../paging/page";
import { PageWindow } from "../paging/page-window";

export type LeaderboardRequest = {
  readonly after: LadderEntry | undefined;
  readonly playerId: AccountId | undefined;
};

type LadderRow = LadderEntry & { displayName: string; handle: string; rating: number };

export class Leaderboard {
  private static readonly NO_BOTS: readonly {
    displayName: string;
    rating: number;
    rank: number;
  }[] = [];

  constructor(
    private readonly pages: LadderPages,
    private readonly standings: LadderStandings,
  ) {}

  async read({ after, playerId }: LeaderboardRequest) {
    const rows = this.pages.page(after, PageWindow.STANDARD.fetchLimit());
    const [fetched, mine] = await Promise.all([rows, this.mineOf(playerId)]);
    const page = PageWindow.STANDARD.page(fetched);
    return { entries: this.entriesOf(page), nextCursor: this.cursorOf(page), mine };
  }
  private entriesOf(page: Page<LadderRow>) {
    const shown = page.shown();
    return shown.map(this.entryOf);
  }

  private entryOf({ displayName, handle, rating }: LadderRow) {
    return { displayName, handle, rating };
  }

  private cursorOf(page: Page<LadderRow>): string | null {
    const boundary = page.boundary();
    return boundary === undefined ? null : new LadderPosition(boundary).encode();
  }

  private mineOf(playerId: AccountId | undefined) {
    return playerId === undefined ? Leaderboard.NO_BOTS : this.standings.standingsOf(playerId);
  }
}
