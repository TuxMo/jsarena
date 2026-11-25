import { like, or, type SQL, sql } from "drizzle-orm";
import { player, publishedItem } from "../../db/schema";

export class GallerySearch {
  constructor(private readonly text: string) {}
  clause(): SQL | undefined {
    const term = this.normalized();
    return term === "" ? undefined : this.matching(`%${term}%`);
  }
  private normalized(): string {
    const trimmed = this.text.trim();
    return trimmed.toLowerCase();
  }
  private matching(pattern: string): SQL | undefined {
    return or(
      like(sql`lower(${publishedItem.displayName})`, pattern),
      like(sql`lower(${player.handle})`, pattern),
      like(sql`lower(${publishedItem.description})`, pattern),
    );
  }
}
