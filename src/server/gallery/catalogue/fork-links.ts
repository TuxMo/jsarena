import { ForkSource, type ForkSourceFacts, type ForkView } from "../../../core/publish/fork";

export class ForkLinks {
  private readonly sources: ReadonlyMap<string, ForkSourceFacts>;

  constructor(facts: readonly ForkSourceFacts[]) {
    this.sources = new Map(facts.map((fact) => [fact.itemId, fact]));
  }

  viewOf(forkItemId: string | null): ForkView | null {
    return forkItemId === null ? null : new ForkSource(this.sources.get(forkItemId)).view();
  }
}
