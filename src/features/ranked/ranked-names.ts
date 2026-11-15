import EN from "../../core/ui/locale/en.json";

export class RankedNames {
  constructor(private readonly viewerId: string) {}

  nameOf(actorId: string): string {
    return actorId === this.viewerId ? EN.ranked.you : EN.ranked.rival;
  }
}
