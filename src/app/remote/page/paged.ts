import type { Remote } from "../remote";
import type { Collected } from "./collected";
import type { PageState } from "./page-state";

export type FooterViews<Shown> = {
  readonly more: () => Shown;
  readonly empty: () => Shown;
  readonly end: () => Shown;
};
export class Paged<Raw, Item> {
  constructor(
    private readonly state: PageState<Raw, Item>,
    private readonly request: (cursor: string | undefined) => void,
  ) {}
  items(): readonly Item[] {
    return this.collected().items();
  }
  latest(): Raw | undefined {
    return this.collected().latest();
  }
  remote(): Remote<undefined> {
    return this.state.remote();
  }
  hasMore(): boolean {
    return this.collected().next() !== undefined;
  }
  footer<Shown>(views: FooterViews<Shown>): Shown {
    if (this.hasMore()) {
      return views.more();
    }
    return this.items().length === 0 ? views.empty() : views.end();
  }
  loadNext(): void {
    this.request(this.collected().next());
  }
  private collected(): Collected<Raw, Item> {
    return this.state.collected();
  }
}
