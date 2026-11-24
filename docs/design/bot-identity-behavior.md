# Bot Identity and Description Contract

## Scope

This is the launch contract for names and descriptions on player-published bots. It is behavior-specific and supplements the UX redesign plan. It does not alter strategy identity: the immutable item identifier remains the system identity, while the name and description are editable presentation fields.

## Creation

- Opening Publish immediately assigns and visibly displays a generated themed name.
- The generated value is an ordinary editable name. There is no separate placeholder state and no unnamed publish path.
- Names use a curated, non-obscene haunted-arena vocabulary plus a short deterministic rune suffix. Arbitrary generated text and external moderation services are forbidden.
- A player may replace the generated name before publishing.
- Description is optional, starts empty, and accepts at most 280 Unicode characters.
- Publish sends the visible name and description together with the existing strategy, appearance, visibility, and provenance fields.

## Naming rules

- Names contain 1–48 Unicode characters after trimming.
- Existing control-character and reserved-word refusals remain in force.
- Name uniqueness is scoped to the owner’s active bots. Different owners may use the same display name.
- Uniqueness comparison is case-insensitive and ignores leading and trailing whitespace.
- The database enforces owner-scoped uniqueness so concurrent requests cannot create duplicates.
- Unpublishing releases the name for reuse. Renaming releases the previous name after the update commits.
- A collision returns a specific adjacent validation error; it never silently renames a user-edited value.

## Editing

- Owners can rename a bot and edit its description without changing its item identifier, revisions, rating, matches, source, or fork provenance.
- The owner-management surface shows the current values and the same limits used during publishing.
- Non-owners receive the existing not-found boundary rather than learning private ownership information.

## Presentation

- Gallery cards, bot detail, leaderboard rows, match references, and owner-management views show the current name.
- Gallery cards and bot detail show the description when present. Empty descriptions use a truthful neutral state rather than generated marketing copy.
- Owner handles namespace names in human-facing copy (`name by @handle`); handles are not stored as part of the bot name.
- Long names and descriptions wrap without hiding information required to choose or identify a bot.

## Verification

- Generator examples and properties prove determinism, allowed vocabulary, bounded length, and absence of unsafe output.
- Worker specifications cover create, edit, collision, reuse after unpublish, owner isolation, description limits, and unchanged item identity/rating/revision data.
- Browser specifications cover the immediately visible generated name, editing before publish, and owner rename/description editing.
- Journey coverage proves publishing without manual naming, gallery/detail presentation, and persistence after rename.
