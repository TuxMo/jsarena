import type { PageSize } from "../../core/paging/page-size";
export class Page<Row> {
  constructor(
    private readonly fetched: readonly Row[],
    private readonly size: PageSize,
  ) {}
  shown(): readonly Row[] {
    return this.fetched.slice(0, this.size.limit());
  }
  overflow(): Row | undefined {
    return this.fetched[this.size.limit()];
  }
  boundary(): Row | undefined {
    const hasMore = this.fetched.length > this.size.limit();
    return hasMore ? this.fetched[this.size.limit() - 1] : undefined;
  }
}
