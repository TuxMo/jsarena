import { asc, desc } from "drizzle-orm";
import { publishedItem, publishedRevision } from "../../db/schema";
import { CompetitiveColumns } from "../catalogue/competitive-columns";

export class DiscoveryOrder {
  private readonly competition = new CompetitiveColumns();
  constructor(private readonly name: string) {}
  clauses() {
    if (this.name === "rating") {
      return this.rating();
    }
    if (this.name === "wins") {
      return this.wins();
    }
    return this.name === "played" ? this.played() : this.newest();
  }
  private newest() {
    return [desc(publishedItem.createdAt), asc(publishedItem.id)];
  }
  private rating() {
    return [desc(publishedRevision.rating), asc(publishedItem.createdAt), asc(publishedItem.id)];
  }
  private wins() {
    return [desc(this.competition.wins()), desc(this.competition.matches()), ...this.oldest()];
  }
  private played() {
    return [desc(this.competition.matches()), desc(this.competition.wins()), ...this.oldest()];
  }
  private oldest() {
    return [asc(publishedItem.createdAt), asc(publishedItem.id)];
  }
}
