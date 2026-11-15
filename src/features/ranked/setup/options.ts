import type { GalleryEntry } from "../../../app/api/endpoints/listings";
import type { OwnItems } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import type { BotOption } from "./bot-select";

export type OwnItem = OwnItems["items"][number];

export class OwnOption {
  constructor(private readonly item: OwnItem) {}

  option(): BotOption {
    const { id, displayName: name, rating } = this.item;
    return { id, label: new Template(EN.ranked.ownOption).fill({ name, rating }) };
  }
}

export class OpponentOption {
  constructor(private readonly entry: GalleryEntry) {}

  option(): BotOption {
    const { id, displayName: name, ownerHandle: handle, rating } = this.entry;
    return { id, label: new Template(EN.ranked.opponentOption).fill({ name, handle, rating }) };
  }
}
