import type { AccountId } from "../../../core/identity/account-id";
import { DisplayName } from "../../../core/identity/display-name";
import { Revision } from "../../../core/publish/revision";
import { Lifecycle, Moderation, Visibility } from "../../../core/visibility/facts";
import { AppearanceJson } from "../appearance-json";
import type { Appearance } from "../shapes/publish-request";

export type ItemFields = {
  readonly displayName: string;
  readonly description: string;
  readonly appearance: Appearance;
  readonly now: number;
};

export class ItemEdit {
  constructor(private readonly fields: ItemFields) {}

  values() {
    const { displayName: proposed, description, appearance, now } = this.fields;
    const displayName = DisplayName.of(proposed);
    const appearanceJson = AppearanceJson.of(appearance).value();
    const named = { displayName: displayName.value(), displayNameKey: displayName.key() };
    return { ...named, description, appearanceJson, updatedAt: new Date(now) };
  }
}

export type ItemIdentity = { readonly id: string; readonly ownerId: AccountId };

export class NewItem {
  constructor(
    private readonly identity: ItemIdentity,
    private readonly fields: ItemFields,
  ) {}

  row() {
    const { displayName, displayNameKey, description, appearanceJson, updatedAt } = new ItemEdit(
      this.fields,
    ).values();
    const currentRevision = Revision.first().value();
    const { id, ownerId } = this.identity;
    return {
      id,
      ownerId: ownerId.value(),
      displayName,
      displayNameKey,
      description,
      appearanceJson,
      visibility: Visibility.PUBLIC.name,
      lifecycle: Lifecycle.ACTIVE.name,
      moderation: Moderation.VISIBLE.name,
      currentRevision,
      createdAt: updatedAt,
      updatedAt,
    };
  }
}
