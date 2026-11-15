import { asc, desc, type SQL, sql } from "drizzle-orm";
import { publishedItem, publishedRevision } from "../db/schema";

export class LadderOrder {
  private readonly terms = [
    desc(publishedRevision.rating),
    asc(publishedItem.createdAt),
    asc(publishedItem.id),
  ];

  clauses(): readonly SQL[] {
    return this.terms;
  }

  rank() {
    const position = sql<number>`row_number() over (order by ${sql.join(this.terms, sql`, `)})`;
    return position.as("rank");
  }
}
