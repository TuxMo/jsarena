import { PageSize } from "../../core/paging/page-size";
import { Page } from "./page";
export class PageWindow {
  static readonly STANDARD = new PageWindow(PageSize.STANDARD);
  private constructor(private readonly size: PageSize) {}
  fetchLimit(): number {
    return this.size.limit() + 1;
  }
  page<Row>(fetched: readonly Row[]): Page<Row> {
    return new Page(fetched, this.size);
  }
}
