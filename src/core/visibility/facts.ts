import { Vocabulary, VocabularyTerm } from "../vocabulary/terms";
export class Visibility<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly PUBLIC = new Visibility("public");
  static readonly PRIVATE = new Visibility("private");
}
export type VisibilityName = typeof Visibility.PUBLIC.name | typeof Visibility.PRIVATE.name;
export class Visibilities extends Vocabulary<Visibility<VisibilityName>> {
  static readonly ALL = new Visibilities([Visibility.PUBLIC, Visibility.PRIVATE]);
}
export class Lifecycle<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly ACTIVE = new Lifecycle("active");
  static readonly UNPUBLISHED = new Lifecycle("unpublished");
}
export type LifecycleName = typeof Lifecycle.ACTIVE.name | typeof Lifecycle.UNPUBLISHED.name;
export class Lifecycles extends Vocabulary<Lifecycle<LifecycleName>> {
  static readonly ALL = new Lifecycles([Lifecycle.ACTIVE, Lifecycle.UNPUBLISHED]);
}
export class Moderation<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly VISIBLE = new Moderation("visible");
  static readonly HIDDEN = new Moderation("hidden");
  static readonly TAKEN_DOWN = new Moderation("taken_down");
}
export type ModerationName =
  | typeof Moderation.VISIBLE.name
  | typeof Moderation.HIDDEN.name
  | typeof Moderation.TAKEN_DOWN.name;
export class Moderations extends Vocabulary<Moderation<ModerationName>> {
  static readonly ALL = new Moderations([
    Moderation.VISIBLE,
    Moderation.HIDDEN,
    Moderation.TAKEN_DOWN,
  ]);
}
export class OwnerStatus<Name extends string = string> extends VocabularyTerm<Name> {
  static readonly ACTIVE = new OwnerStatus("active");
  static readonly BANNED = new OwnerStatus("banned");
}
export type OwnerStatusName = typeof OwnerStatus.ACTIVE.name | typeof OwnerStatus.BANNED.name;
export class OwnerStatuses extends Vocabulary<OwnerStatus<OwnerStatusName>> {
  static readonly ALL = new OwnerStatuses([OwnerStatus.ACTIVE, OwnerStatus.BANNED]);
}
export type ItemFacts = {
  readonly ownerId: string;
  readonly visibility: VisibilityName;
  readonly lifecycle: LifecycleName;
  readonly moderation: ModerationName;
  readonly currentRevision: number;
};
export type OwnerFacts = { readonly status: OwnerStatusName };
export type Requester = { readonly accountId: string | undefined };
