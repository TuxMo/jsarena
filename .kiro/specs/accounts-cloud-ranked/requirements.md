# Requirements Document

## Introduction

This feature adds optional Google sign-in to JS Arena. A signed-in player gets cloud sync of drafts and progress, can publish a monster and strategy to a public gallery, and can play ranked battles on an Elo-style ladder against published bots. Anonymous local play stays fully available and unchanged. The feature adds one Cloudflare Worker that serves the static app and `/api/*` routes on `jsarena.com`, with a D1 database. This document is planning only. No Cloudflare, DNS, deployment, or paid-service action happens without explicit owner authorization, and credentials never enter the repository or `.kiro/`.

Strategies are either private drafts or public Published_Items. A private strategy never competes against other Players. Competing in ranked play requires a public Published_Item, so every ranked opponent is public. A Player develops against private strategies by fighting local bots, which the Player builds from public strategies and which run in the browser Sandbox. In a ranked match the challenger's browser receives the opponent source and runs both sides in the browser Sandbox. The Worker does not run opponents for every match.

Server-side QuickJS is limited to publish-time validation and the re-checking of sampled Replays. Both are a later phase gated on a QuickJS-on-Workers spike. The first release ships ranked results with Verification_State `submitted` only and never claims `verified`. Requirement 21 holds the later-phase behavior.

Amendment to `persistence-deployment`: this document sets one Strategy source limit of 32 KiB (32,768 bytes), equal to `DEFAULT_LIMITS.sourceBytes` in `src/core/sandbox/limits.ts`. The limit applies to the editor, the Local_Store, export and import, sync, publish, and ranked play. It replaces the 64 KiB limit in the older `persistence-deployment` spec, and that spec is amended accordingly.

Rating belongs to the bot, per Published_Revision. Each Published_Revision starts at Rating 1200. Republishing with changed code creates a new Published_Revision with a fresh Rating. Older Published_Revisions keep their final Rating and match history but leave the opponent pool and the Leaderboard, so only the latest Published_Revision of a Published_Item is on the ladder. Draft versions are every saved edit and stay private. Published_Revisions are permanent and immutable, are created only by an explicit owner publish action that copies the chosen draft version into its own revision row, and are never pruned. Ranked matches use only Published_Revisions. Drafts and Local_Bots never get a Rating and never appear on the Leaderboard.

Source of a public bot is readable by every Player, so copying cannot be prevented. The feature limits copying with a duplicate-source rejection at publish time that applies only to source held by another Account's live public Published_Revision (an Account may republish code equal to one of its own older revisions, which creates a new Published_Revision with a fresh Rating, but code identical to the Latest_Revision of the same Published_Item is rejected as no change, so a Rating cannot be reset without a real change), shows the first-published date and a "forked from" link, and routes abuse through the Report flow. Near-duplicate detection is out of scope.

There are no open items for Owner confirmation.

Out of scope for the first release: server-side re-checking of Replays, server-side sandbox validation of published Strategies, private strategies competing against other Players, near-duplicate source detection, paywalls and entitlements (the design leaves room for them), third-party moderation services, and any email, name, or photo from Google.

## Glossary

- **App**: The JS Arena browser application (Learn and Battle modes).
- **Worker**: The single Cloudflare Worker that serves static assets and `/api/*` routes on one origin.
- **API**: The Hono routes under `/api/*` served by the Worker.
- **Auth_Service**: The Better Auth integration inside the Worker, using its Google social provider.
- **Session**: An authenticated browser session stored in D1 and carried in an HttpOnly cookie.
- **Player**: A person using the App, signed in or anonymous.
- **Account**: The D1 record linking one Google subject ID to one Player Handle.
- **Handle**: The unique public name a signed-in Player chooses.
- **Local_Store**: The IndexedDB persistence defined in `persistence-deployment`.
- **Sync_Service**: The App component that exchanges drafts and progress records with the API.
- **Record**: One synced item: a Draft, a Strategy_Version, or a lesson progress entry, with a schema version.
- **Strategy**: A language and source text of at most 32 KiB (32,768 bytes), equal to `DEFAULT_LIMITS.sourceBytes`. This amends the 64 KiB limit in `persistence-deployment`.
- **Strategy_Version**: One immutable synced row holding language, source, metadata, content hash, and saved time. A Strategy_Version is never modified after creation.
- **Draft**: A mutable synced Record that refers to its Strategy_Versions by identifier and may carry a Fork_Source. The current Strategy of a Draft is its newest Strategy_Version. Every saved edit creates a Strategy_Version, and these are private draft versions.
- **Earlier_Version**: A Strategy_Version of a Draft that is not the newest.
- **Local_Bot**: A bot the Player builds in the browser from public Strategies, used as a local opponent and run in the browser Sandbox. A Local_Bot has no Rating and never appears on the Leaderboard.
- **Bot**: A Published_Item viewed as a ranked competitor. A Bot is identified by its Published_Item, and its ladder entry is its Latest_Revision.
- **Private_Strategy**: A Strategy that exists only as the owner's Draft and is not a Published_Item.
- **Appearance**: The cosmetic seed and options of a monster. Appearance never changes gameplay rules.
- **Published_Item**: The public identity of one Bot, holding its owner Account, display name, Appearance, Visibility, and first-published time. Each publish or republish of changed code creates a numbered Published_Revision. The display name and Appearance are mutable cosmetic fields that do not create a Published_Revision.
- **Published_Revision**: One permanent, immutable, numbered row of a Published_Item holding the Strategy, its Normalized_Source_Hash, the optional Fork_Source, the published time, and its own Rating. A Published_Revision is created only by an explicit owner publish action that copies the chosen draft Strategy_Version, and is never pruned. A challenge pins a Published_Revision.
- **Latest_Revision**: The Published_Revision of a Published_Item with the highest revision number.
- **Ladder**: The set of Latest_Revisions of Published_Items that have Visibility `public`, are not unpublished, hidden, or taken down, and belong to an Account that is not deleted or banned. Only the Ladder is challengeable and listed on the Leaderboard.
- **Normalized_Source_Hash**: The SHA-256 hash of the language tag followed by the source after normalization. Normalization converts every CRLF and lone CR line ending to LF and removes trailing spaces and tabs from the end of every line, and changes nothing else. Two Published_Revisions hold the same hash when their language and normalized source are equal.
- **Fork_Source**: A reference (`forked_from`) to the public Published_Revision whose source a Player started from through the "start from this bot" action. A Draft carries it locally, and a Published_Revision stores it.
- **Bot_Page**: The public page of one Published_Item showing its display name, owner Handle, Appearance, first-published date, Fork_Source link, Latest_Revision Rating, and public Strategy source.
- **Visibility**: A field on a Published_Item. The first release supports only `public`. The design reserves `private`.
- **Gallery**: The public list of visible Published_Items.
- **Engine**: The headless deterministic simulation engine shared by Learn and Battle.
- **Sandbox**: The QuickJS runtime inside a Web Worker that enforces the untrusted-code limits. In the first release, Strategy code runs only in the browser Sandbox. In the later phase, a server-side Sandbox runs publish-time validation and Replay re-checks.
- **Match_Service**: The API component that issues challenges and seeds, pins Published_Revisions, records submitted Replays, and updates the Ratings of the two pinned Published_Revisions. In the first release the Match_Service runs no Strategy code.
- **Challenge**: A server record of one ranked attempt, naming the challenger's public Published_Item, the opponent's public Published_Item, the pinned Published_Revision of each, and one server-issued seed.
- **Replay**: The serialized deterministic record of a match produced by the Engine in the challenger's browser.
- **Verification_State**: One of `local`, `submitted`, `verified`, `voided`. The first release uses only `local` and `submitted`. `verified` and `voided` belong to the later phase. `verified` means the server re-simulated the match and the result matched.
- **Ranked_Match**: A match recorded by the Match_Service that affects ratings.
- **Rating**: An Elo-style number that belongs to one Published_Revision. Each Published_Revision starts at 1200 and changes only through Ranked_Matches that pin it. A Draft, a Strategy_Version, a Local_Bot, and an Account have no Rating.
- **Later_Phase**: Behavior in Requirement 21, gated on a QuickJS-on-Workers spike, and not part of the first release.
- **Leaderboard**: The public ordered list of the Latest_Revisions on the Ladder, ranked by Rating.
- **Report**: A Player's flag on a Published_Item or Handle.
- **Owner**: The repository owner who reviews Reports and performs takedowns.
- **Word_List**: The reserved and offensive word list used for Handle and display name checks.
- **Migration**: A drizzle-kit generated SQL file applied through wrangler.
- **Logger**: The Pino logger used by Worker code.

## Requirements

### Requirement 1: Anonymous play stays available

**User Story:** As a Player, I want to play without an account, so that sign-in is never required to learn or battle.

#### Acceptance Criteria

1. THE App SHALL provide every Learn lesson and every Battle mode against local opponents without a Session, with no sign-in prompt, account-creation prompt, or blocked action at any point in play.
2. WHEN the Player edits a draft, completes a lesson, finishes a battle, or changes a setting without a Session, THE App SHALL write the draft, progress, or setting to the Local_Store within 1 second of the change.
3. WHEN the Player reloads the App in the same browser profile without a Session, THE App SHALL restore the anonymous drafts, progress, and settings last written to the Local_Store.
4. WHILE the Player is not signed in, THE App SHALL make zero requests to `/api/*` routes that require a Session.
5. THE App SHALL display a "local" and "unverified" label next to every result produced without the Match_Service, on every screen where that result is shown.
6. IF the API is unreachable (no response within 5 seconds, a network failure, or an error response), THEN THE App SHALL continue all anonymous Learn and Battle play with no change to gameplay, with no blocking error dialog, and with all Local_Store data preserved.
7. IF the Local_Store is unavailable or a write to it fails (storage disabled, quota exceeded, or write error), THEN THE App SHALL continue the current play session in memory and SHALL display a message that progress will not be saved after the page closes.

### Requirement 2: Google sign-in and sign-out

**User Story:** As a Player, I want to sign in with Google, so that I can sync, publish, and play ranked.

#### Acceptance Criteria

1. WHEN the Player chooses sign-in, THE Auth_Service SHALL start the Google authorization flow using the Better Auth Google provider and redirect the Player to Google within 2 seconds.
2. WHEN Google authorization succeeds, THE Auth_Service SHALL create a Session with a lifetime of 30 days and set it in an HttpOnly, Secure, SameSite=Lax cookie.
3. WHEN Google authorization succeeds, THE App SHALL return the Player to the page the Player was on when sign-in was chosen and show the Player as signed in within 3 seconds, with the Local_Store unchanged.
4. IF Google authorization is denied, is cancelled, or fails, THEN THE App SHALL show a message indicating that sign-in did not complete, create no Session, set no cookie, and keep the Player in anonymous mode with the Local_Store unchanged.
5. WHEN the Player chooses sign-out, THE Auth_Service SHALL delete the Session in D1 and clear the cookie, and THE App SHALL return the Player to anonymous mode within 2 seconds with the Local_Store unchanged.
6. WHILE the Player is signed out, THE App SHALL hide cloud, publish, and ranked actions that need a Session and show a sign-in prompt in their place.
7. WHEN a client address exceeds 10 authentication requests within 60 seconds, THE Auth_Service SHALL reject further authentication requests from that address until the 60-second window ends and indicate that the Player must retry later.
8. WHEN a Session expires, THE App SHALL return the Player to anonymous mode, show a message indicating that the session ended, and keep the Local_Store unchanged.
9. THE Worker SHALL keep all Session tokens out of JavaScript-readable storage and out of response bodies.
10. IF the Auth_Service or Google is unavailable or does not respond within 10 seconds, THEN THE App SHALL show a message indicating that sign-in is unavailable, create no Session, and keep all anonymous features working with the Local_Store unchanged.

### Requirement 3: Minimal identity data

**User Story:** As a Player, I want the service to keep as little personal data as possible, so that my privacy is protected.

#### Acceptance Criteria

1. WHEN a Player signs in with Google, THE Auth_Service SHALL store exactly one external identity value per Account, which is the Google subject ID, through the library's account link.
2. WHEN a Player signs in with Google, THE Auth_Service SHALL request only the Google scopes needed to obtain the subject ID, and SHALL NOT request the email scope, the profile scope, or any other scope that returns email, name, or photo.
3. THE Worker SHALL persist zero Google email, Google name, or Google photo values in any storage it writes, including when the Google response contains those values.
4. THE App SHALL render zero Google email, Google name, or Google photo values on any screen, in any state, including the signed-in state.
5. THE Logger SHALL write zero Session tokens, cookie values, Google subject IDs, or Strategy source to logs, at every log level and for both success and error paths.
6. WHEN the Player requests account deletion, THE API SHALL delete the Account, all Sessions, all synced Records, and all Published_Items and Published_Revisions of that Player, and SHALL remove every Bot of that Player from the Leaderboard and from the ranked opponent pool, so that none of them can be retrieved afterward. Deleting an Account is the only operation that removes a Published_Revision.
7. IF any part of account deletion fails, THEN THE API SHALL report an error indicating that deletion did not complete, SHALL leave the Player able to request deletion again, and SHALL keep the Player's Local_Store data unchanged.
8. WHEN account deletion completes, THE App SHALL keep all of the Player's Local_Store data unchanged and SHALL show the Player as signed out.

### Requirement 4: Handle selection

**User Story:** As a signed-in Player, I want to pick a unique public handle, so that others see a name that is not tied to my Google identity.

#### Acceptance Criteria

1. WHEN a signed-in Player has an Account with no Handle and the Player starts a publish action or a ranked action, THE App SHALL show a Handle prompt and SHALL NOT start the requested action until a Handle is saved.
2. IF a Player dismisses the Handle prompt without saving a Handle, THEN THE App SHALL close the prompt, leave the Account without a Handle, and not start the requested publish or ranked action.
3. THE API SHALL accept a Handle only when it is 3 to 20 characters long and contains only the lowercase letters a to z, the digits 0 to 9, and the underscore character.
4. IF a submitted Handle is shorter than 3 characters, is longer than 20 characters, or contains a character outside the allowed set, THEN THE API SHALL reject the Handle with a reason code identifying the format violation and leave the Account's current Handle unchanged.
5. IF a submitted Handle matches an entry in the Word_List after normalization, THEN THE API SHALL reject the Handle with a reason code identifying a disallowed word and leave the Account's current Handle unchanged.
6. IF a submitted Handle is already held by another Account, THEN THE API SHALL reject the Handle with a reason code identifying that the Handle is taken and leave all existing Handles unchanged.
7. THE API SHALL compare Handles case-insensitively, so that two Handles differing only in letter case are treated as the same Handle, and SHALL enforce uniqueness in D1.
8. WHEN two or more requests from different Accounts claim the same Handle concurrently, THE API SHALL save the Handle for exactly one Account and reject every other request with the reason code identifying that the Handle is taken.
9. IF the API cannot save a Handle because D1 is unavailable or returns an error, THEN THE API SHALL return an error response indicating that the save failed and leave the Account's current Handle unchanged.
10. WHEN the API rejects a Handle, THE App SHALL display, within 1 second of receiving the response, text stating the reason, programmatically associated with the Handle input field, and SHALL retain the entered value in the field.
11. IF an Account submits more than 5 Handle change requests within any rolling 60-minute window, THEN THE API SHALL reject each further request in that window with a reason code identifying that the rate limit was exceeded, and leave the Account's current Handle unchanged.
12. IF the API rejects a Handle change because the rate limit was exceeded, THEN THE App SHALL display text stating that the limit was reached, associated with the Handle input field.

### Requirement 5: Cloud sync of drafts and progress

**User Story:** As a signed-in Player, I want my drafts and progress to follow me across browsers, so that I can continue anywhere.

#### Acceptance Criteria

1. WHILE the Player is signed in and the browser is online, THE Sync_Service SHALL send each locally created Record to the API within 5 seconds of the change being saved locally and SHALL fetch remote Records at sign-in and then at intervals of at most 60 seconds.
2. THE API SHALL store each Strategy_Version as its own immutable row holding language, source, metadata, content hash, and saved time, and SHALL store each Draft as a row that refers to its Strategy_Versions by identifier and carries its optional Fork_Source.
3. THE API SHALL store Records per Account keyed as defined in `persistence-deployment` (`learn:{id}:{language}`, `battle:{id}`, and lesson progress per lesson version), and SHALL NOT return or modify Records belonging to a different Account.
4. WHEN the API receives a Strategy_Version whose identifier already exists with identical content, THE API SHALL leave the stored row unchanged and report success.
5. IF the API receives a Strategy_Version whose identifier already exists with different content, THEN THE API SHALL reject it with a validation failure response and leave the stored row unchanged.
6. THE Sync_Service SHALL treat the current Strategy of a Draft as the Strategy_Version with the newest saved time among the Strategy_Versions the Draft refers to.
7. WHEN two Strategy_Versions of one Draft have equal saved times and differing content, THE Sync_Service SHALL treat the one with the greater content hash as newer, so that both sides converge on the same current Strategy.
8. THE Sync_Service SHALL keep at most 10 Earlier_Versions per Draft and, WHEN an eleventh Earlier_Version exists, SHALL drop the oldest one first on both the Local_Store and the API.
9. THE Sync_Service SHALL merge Strategy_Versions by set union keyed by Strategy_Version identifier, and SHALL apply the 10-Earlier_Version cap after the union.
10. FOR ALL sets of Records, merging local into remote and then remote into local SHALL produce the same set on both sides (convergence property).
11. FOR ALL sets of Records, merging a set with itself SHALL leave the set unchanged (idempotence property).
12. WHEN a Player signs in for the first time on a browser that holds one or more local Records, THE App SHALL offer to import local drafts and progress to the cloud and SHALL upload nothing until the Player chooses to import or decline.
13. IF the Player declines the import, THEN THE App SHALL keep local Records unchanged, upload none of them, and not repeat the offer for that Account on that browser.
14. IF a sync request fails, THEN THE Sync_Service SHALL keep all local Records unchanged, show a sync-failed status within 2 seconds, and retry with exponential backoff starting at 1 second, doubling per attempt, and capped at 5 minutes, until the request succeeds.
15. WHILE the browser is offline, THE Sync_Service SHALL queue changes locally without loss, send no requests, and WHEN connectivity returns, SHALL send the queued changes within 5 seconds.
16. IF D1 returns an error, THEN THE API SHALL respond with a generic failure code that exposes no database details, log the error through the Logger, and leave previously stored Records unchanged.
17. IF a submitted Record has an invalid shape, an unsupported schema version, or a Strategy larger than 32 KiB (32,768 bytes), THEN THE API SHALL reject the Record with a validation failure response, store nothing from that Record, and leave previously stored Records unchanged.
18. IF a synced Record read from the API fails validation, THEN THE Sync_Service SHALL ignore the Record, keep the local Record unchanged, and not overwrite the remote Record with the invalid data.

### Requirement 6: Publishing monsters and strategies

**User Story:** As a signed-in Player, I want to publish my strategy and monster, so that others can see and fight it.

#### Acceptance Criteria

1. WHEN a signed-in Player with a Handle submits a valid publish request that names a draft Strategy_Version, THE API SHALL store a Published_Item holding Appearance, display name, Visibility `public`, owner Account, and first-published time, SHALL create Published_Revision 1 as a copy of that Strategy_Version's language and source with Rating 1200, and SHALL return a success response containing the Published_Item identifier within 2 seconds.
2. IF a publish request is submitted by a Player who is not signed in or has no Handle, THEN THE API SHALL reject it with a reason code indicating the missing sign-in or Handle and SHALL store no Published_Item.
3. THE API SHALL accept a display name only when it is 1 to 32 characters long, contains no control characters, and passes the Word_List check.
4. IF a display name is empty, longer than 32 characters, contains a control character, or fails the Word_List check, THEN THE API SHALL reject the publish request with a reason code identifying the display name rule that failed and SHALL leave existing Published_Items unchanged.
5. THE API SHALL accept a publish request only when it matches the exact allowed shape (Strategy_Version identifier, language, source, display name, Appearance, and an optional Fork_Source), with no missing and no unknown fields, and with the source of at most 32,768 bytes (32 KiB).
6. IF a publish request does not match the exact allowed shape or its Strategy exceeds 32,768 bytes, THEN THE API SHALL reject the publish request with a reason code identifying the shape or size violation and SHALL leave existing Published_Items unchanged.
7. THE API SHALL treat Appearance as cosmetic data that does not alter Engine rules, stats, or action limits, so that two Published_Items differing only in Appearance produce identical Engine results for the same seed and Strategy.
8. WHEN the owner Player unpublishes a Published_Item, THE API SHALL remove it from the Gallery, the Leaderboard, and the pool of ranked opponents within 5 seconds, SHALL retain no public listing of it, and SHALL keep all its Published_Revisions with their Ratings and match history.
9. WHEN the owner Player explicitly republishes an existing Published_Item, including with a Strategy whose Normalized_Source_Hash equals that of an older, non-latest Published_Revision of the same Account (a revert), and except as Criterion 26 provides, THE API SHALL create a new Published_Revision with the next number as a copy of the chosen draft Strategy_Version, with Rating 1200, SHALL keep the Published_Item identifier and first-published time, and SHALL remove the previous Latest_Revision from the Ladder while keeping its final Rating, match history, and source unchanged.
10. THE App SHALL create a Published_Revision only through an explicit owner publish action, and SHALL create none when a Draft is saved, edited, or synced.
11. THE API SHALL limit each Account to 10 publish requests per rolling 60 minutes and to 20 Published_Items in total.
12. IF a publish request exceeds the rate limit or the Published_Item cap, THEN THE API SHALL reject it with a reason code distinguishing rate limit from cap and SHALL leave existing Published_Items and Published_Revisions unchanged.
13. WHILE a Published_Item has Visibility `public` and is not hidden, taken down, or unpublished, THE Gallery SHALL list it with Handle, display name, Appearance, and first-published date.
14. WHEN a Player starts the publish action, THE App SHALL display a warning, before any publish request is sent, that the Strategy source of a public item is readable by other Players, and SHALL send the request only after the Player confirms.
15. WHEN a Player confirms a publish action, THE App SHALL run the Strategy in the browser Sandbox within the Sandbox limits and SHALL send the publish request only if the Strategy returns a valid action shape.
16. IF the browser Sandbox check fails, exceeds a Sandbox limit, or returns an invalid action shape, THEN THE App SHALL send no publish request and SHALL show a message identifying which of those failed.
17. WHEN the API receives a publish request, THE API SHALL validate shape and size only and SHALL run no Strategy code in the first release. Server-side sandbox validation is defined in Requirement 21.
18. WHEN the API receives a publish request, THE API SHALL compute the Normalized_Source_Hash of the submitted language and source.
19. IF the Normalized_Source_Hash equals the Normalized_Source_Hash of an existing Published_Revision in the same language that belongs to a public Published_Item that has not been unpublished or deleted and is owned by a different Account, THEN THE API SHALL reject the publish request with a duplicate reason code, create no Published_Revision, and leave existing Published_Items and Published_Revisions unchanged.
20. WHERE a publish request names a Fork_Source, THE API SHALL accept it only if it refers to an existing Published_Revision of a Published_Item that is public, SHALL store it as the forked_from reference on the new Published_Revision, and IF it refers to no such Published_Revision, THEN THE API SHALL reject the request with a reason code identifying an invalid fork source and create no Published_Revision.
21. THE API SHALL leave every Published_Revision unchanged after creation, including its Strategy, Normalized_Source_Hash, Fork_Source, published time, and revision number, and SHALL give no route that edits or deletes a single Published_Revision.
22. WHEN the owner Player changes only the display name or Appearance of a Published_Item, THE API SHALL apply the display name rules of criteria 3 and 4, update the Published_Item, create no Published_Revision, and leave every Rating unchanged.
23. WHEN a publish request carries a language and Normalized_Source_Hash held only by Published_Revisions of the requesting Account, including Published_Revisions of the same or another Published_Item of that Account, THE API SHALL accept the request, except as Criterion 26 provides, and create a new Published_Revision with Rating 1200, independent of the Rating of any earlier Published_Revision with the same hash.
24. WHEN two publish requests from different Accounts carry the same language and Normalized_Source_Hash concurrently, THE API SHALL create a Published_Revision for exactly one of them and reject the other with the duplicate reason code.
25. WHEN no Published_Item of any Account holding a given language and Normalized_Source_Hash remains public and live, THE API SHALL accept a publish request carrying that language and hash from any Account.
26. IF a republish request carries the same language and Normalized_Source_Hash as the Latest_Revision of the same Published_Item, THEN THE API SHALL reject the request with the reason code `publish.no-change`, create no Published_Revision, and leave the Latest_Revision, every Rating, and every Ladder entry unchanged.

### Requirement 7: Visibility, private strategies, and local bots

**User Story:** As a Player, I want my private strategies to stay private and to develop against local bots, so that only strategies I choose to publish compete against others.

#### Acceptance Criteria

1. THE API SHALL store a Visibility field on every Published_Item, with exactly one value per item drawn from the set `public` and `private`.
2. IF a request to create or update a Published_Item carries a Visibility value other than `public` in the first release, THEN THE API SHALL reject the request, leave any stored Published_Item unchanged, and return an error indicating that the Visibility value is not supported.
3. WHEN the API returns a Published_Item to a requester, THE API SHALL include the Strategy source only if the item's Visibility is `public` or the requester is the owner Account of the item.
4. WHERE a Published_Item has Visibility `private`, THE API SHALL omit the Strategy source from every response to any requester that is not authenticated as the owner Account, including anonymous requesters, and SHALL return the same response shape as for a `public` item with the Strategy source field absent.
5. IF a challenge names a Published_Item whose Visibility is not `public` as challenger or opponent, THEN THE Match_Service SHALL reject the challenge with an error indicating that only public items can compete, create no Ranked_Match, and make no Rating change.
6. THE Match_Service SHALL return the opponent Strategy source to the challenger's browser only for a Published_Item with Visibility `public`.
7. WHEN a Player fights a Local_Bot, THE App SHALL run both sides in the browser Sandbox, label the result "local" and "unverified", send no request to the Match_Service, and give no Rating to the Local_Bot, the Draft, or any Published_Revision.
8. THE App SHALL let a Player build a Local_Bot only from public Strategies and from the Player's own Drafts, and SHALL NOT upload a Private_Strategy to the API unless the Player signed in and enabled sync of that Draft.
9. THE API SHALL evaluate every Visibility decision in a single shared function, so that route handlers contain no Visibility comparisons and a future entitlement check can be added without changing any route's request or response shape.

### Requirement 8: Gallery browsing

**User Story:** As a Player, I want to browse published monsters, so that I can find opponents and inspiration.

#### Acceptance Criteria

1. THE Gallery SHALL be viewable without sign-in.
2. WHEN a Player requests a Gallery page, THE API SHALL return at most 50 Published_Items per page, ordered by a fixed sort key with a deterministic tiebreaker so that repeated requests for the same page return the same items in the same order while the set of Published_Items is unchanged.
3. IF the Gallery contains no Published_Items visible to the Player, THEN THE App SHALL show an empty-state message indicating that no monsters are published and SHALL show no retry control.
4. WHILE a Published_Item is hidden by a Report or taken down, THE Gallery SHALL omit it from every page and SHALL NOT count it toward the 50-item page size.
5. IF a Gallery request fails or does not complete within 10 seconds, THEN THE App SHALL show an error message indicating the Gallery could not be loaded and a retry control, SHALL keep any previously loaded pages visible, and SHALL send a new Gallery request when the Player activates the retry control.
6. THE App SHALL render each Appearance as an SVG generated locally from its seed and SHALL make zero requests for images to any origin other than the App's own origin.
7. THE App SHALL show on each Gallery entry and on each Bot_Page the first-published date of the Published_Item, and the Latest_Revision Rating on the Bot_Page.
8. WHERE the Latest_Revision of a Published_Item has a Fork_Source that refers to an available public Published_Revision, THE App SHALL show a "forked from" link on the Gallery entry and the Bot_Page that names the Handle of the source owner and opens the Bot_Page of the source Published_Item.
9. IF the Fork_Source of a Published_Revision refers to a Published_Revision that is unpublished, taken down, or deleted, THEN THE App SHALL show the text "forked from a bot that is no longer available" with no link and no Handle.
10. WHEN a Player activates the "start from this bot" action on a public Bot_Page or Gallery entry, THE App SHALL copy the public Strategy source and language of the Latest_Revision into a new Draft in the Player's Local_Store within 1 second, set the Fork_Source of that Draft to that Published_Revision, and not require a Session.
11. WHEN a Player edits a Draft that has a Fork_Source, THE App SHALL keep the Fork_Source on the Draft, and WHEN the Player publishes that Draft, THE App SHALL send the Fork_Source in the publish request.
12. IF the "start from this bot" action cannot complete because the source is no longer public or the Local_Store write fails, THEN THE App SHALL create no Draft and SHALL show a message stating that the bot could not be copied.

### Requirement 9: Ranked battles

**User Story:** As a signed-in Player, I want to challenge published bots on a ladder, so that I can earn a rating.

#### Acceptance Criteria

1. WHEN a signed-in Player with a Handle challenges a Published_Item on the Ladder using one of the Player's own Published_Items on the Ladder, THE Match_Service SHALL create a Challenge that pins the Latest_Revision of both items, and SHALL return the Challenge identifier, the server-issued seed, and the pinned opponent Strategy source to the challenger within 2 seconds.
2. THE challenger's browser SHALL run both Strategies in the browser Sandbox against the pinned Published_Revisions, and THE Match_Service SHALL run no Strategy code for the Challenge in the first release.
3. WHEN the challenger submits a Replay within the submission window, THE Match_Service SHALL validate that the Replay matches the exact allowed shape and does not exceed 1 MiB (1,048,576 bytes), SHALL validate that the Replay names the pinned Published_Revisions of the Challenge, and SHALL record it with Verification_State `submitted`.
4. IF a submitted Replay fails shape validation, exceeds 1 MiB, or names Published_Revisions other than the pinned ones, THEN THE Match_Service SHALL reject the Replay with an error indicating the failed check, record no Ranked_Match result, make no Rating change, and keep the Challenge open until its submission window ends.
5. WHEN either owner republishes or unpublishes a Published_Item named by a Challenge after the Challenge is created, THE Match_Service SHALL keep the pinned Published_Revision and its source for that Challenge unchanged, so that the fight uses the revision that was pinned.
6. IF the challenger's Published_Item and the opponent Published_Item have the same owner Account, THEN THE Match_Service SHALL reject the challenge with an error indicating self-challenge is not allowed, create no Challenge, create no Ranked_Match, and make no Rating change.
7. IF an Account issues more than 10 challenges within any 60-second period, THEN THE Match_Service SHALL reject each further challenge in that period with an error indicating the rate limit and the time until the next challenge is allowed, and create no Ranked_Match.
8. WHEN a Ranked_Match is recorded, THE Match_Service SHALL update the Rating of the challenger's pinned Published_Revision and the Rating of the opponent's pinned Published_Revision using an Elo formula with a K-factor of 32, with each Published_Revision starting at a Rating of 1200, rounding the challenger revision's Rating change to the nearest integer and setting the opponent revision's Rating change to the negative of the challenger revision's change, and SHALL change no other Rating.
9. FOR ALL Ranked_Matches between two Published_Revisions, the sum of the two Rating changes SHALL equal zero (zero-sum property).
10. WHEN a Ranked_Match result is voided in the Later_Phase (Requirement 21), THE Match_Service SHALL reverse both Rating changes recorded for that Ranked_Match, subtracting only that match's change from each of the two pinned Published_Revisions, so that the sum of both Ratings remains unchanged.
11. IF a Replay is submitted with a seed that was not issued to the submitting challenger, THEN THE Match_Service SHALL reject the Replay with an error indicating an invalid seed, record no Ranked_Match result, and make no Rating change.
12. IF a Replay is submitted for a seed that already has an accepted Replay, THEN THE Match_Service SHALL reject the Replay with an error indicating the seed was already used, and leave the existing Ranked_Match result and Rating unchanged.
13. IF the challenger does not submit a Replay within 10 minutes after the Challenge is created, THEN THE Match_Service SHALL mark the Challenge expired, make no Rating change, and reject any later Replay for that seed with an error indicating the challenge expired.
14. IF the same two Published_Items already have 5 rated matches, counted in either direction and across all of their Published_Revisions, within the rolling 24 hours before a challenge, THEN THE Match_Service SHALL reject the challenge with an error indicating the pair limit and the retry-after time in whole seconds, create no Ranked_Match, and make no Rating change.
15. THE Match_Service SHALL decline a challenge if the Account of the challenger or opponent has been deleted or banned, create no Ranked_Match, and make no Rating change.
16. IF a challenge names a Published_Item that is not on the Ladder, THEN THE Match_Service SHALL reject the challenge with an error indicating that the bot is not on the ladder, create no Challenge, and make no Rating change.
17. IF a Replay is submitted for a Challenge in which a pinned Published_Revision is no longer the Latest_Revision of a Published_Item on the Ladder, THEN THE Match_Service SHALL reject the Replay with an error indicating that the revision was superseded, record no Ranked_Match result, and make no Rating change, so that a Published_Revision that left the Ladder keeps its final Rating.
18. THE Match_Service SHALL reject a challenge or Replay that names a Draft, a Strategy_Version, or a Local_Bot, create no Ranked_Match, and make no Rating change.

### Requirement 10: Ranked result verification state

**User Story:** As a Player, I want to know how far a ranked result can be trusted, so that I can read the ladder honestly.

#### Acceptance Criteria

1. THE Match_Service SHALL set Verification_State `submitted` on every accepted Replay in the first release, and SHALL set no result to `verified` or `voided` in the first release.
2. THE App SHALL label each result with its Verification_State using distinct visible text for each state in use: local or submitted. In the later phase the labels verified and voided SHALL also be shown.
3. WHERE a result has Verification_State `submitted`, THE App SHALL display text describing it as accepted but not re-checked by the server.
4. THE Match_Service SHALL record the Engine version with each Replay.
5. FOR ALL Replays produced by the Engine, re-simulating with the same seed and Strategies SHALL produce an identical result (determinism property).
6. WHEN the Owner reviews a Report, THE Owner MAY mark the reported Published_Item's or Account's recent `submitted` matches for re-check in the later phase. The first release SHALL record that mark and make no re-check.

### Requirement 11: Leaderboard

**User Story:** As a Player, I want to see top-rated bots, so that I know where my bots stand.

#### Acceptance Criteria

1. WHEN a visitor opens the Leaderboard without being signed in, THE App SHALL display the Leaderboard without requiring sign-in.
2. THE Leaderboard SHALL list, for each entry, only the bot display name, the owner Handle, and the Rating of the Latest_Revision of a Published_Item on the Ladder, ordered by Rating descending, with first-published time ascending and then Published_Item identifier ascending as the deterministic tiebreakers when Ratings are equal.
3. THE Leaderboard SHALL list at most one entry per Published_Item, being its Latest_Revision, and SHALL list no older Published_Revision, no Draft, and no Local_Bot.
4. WHEN the Leaderboard is requested, THE API SHALL return at most 50 entries per page, and SHALL return an empty page with no error when the requested page has no entries.
5. WHEN the Rating of a Published_Revision changes, THE API SHALL include the changed Rating and the resulting order in the response to the next Leaderboard request received after the change is saved.
6. THE API SHALL exclude from every Leaderboard page every Published_Item that is not on the Ladder, including Published_Items of an Account that the Owner has deleted or banned, and unpublished, hidden, and taken-down Published_Items.
7. WHEN a Published_Item gains a new Latest_Revision, THE API SHALL replace the previous Latest_Revision with the new one on the Leaderboard within 5 seconds, at Rating 1200.
8. WHILE a signed-in Player views the Leaderboard, THE App SHALL show the rank (position in the full ordering, starting at 1) and Rating of each of the Player's own Published_Items on the Ladder, including when an entry is not on the displayed page, and SHALL show no single account rank.
9. WHILE a signed-in Player who has no Published_Item on the Ladder views the Leaderboard, THE App SHALL show a message stating that the Player has no ranked bots.
10. IF the Leaderboard request fails or does not complete within 10 seconds, THEN THE App SHALL keep any previously displayed entries, show an error message indicating the Leaderboard could not be loaded, and show a retry control.
11. WHEN the Player activates the retry control, THE App SHALL send the Leaderboard request again and remove the error message once the request succeeds.

### Requirement 12: Abuse protection and moderation

**User Story:** As the Owner, I want simple rules-based abuse controls, so that the public surface stays safe without a third-party service.

#### Acceptance Criteria

1. WHEN a Player submits a Handle or display name, THE API SHALL apply the format and Word_List rules of Requirement 4 (Handle) and Requirement 6 (display name), compared case-insensitively after normalization.
2. IF a submitted Handle or display name violates a content rule, THEN THE API SHALL reject the submission, leave the stored value unchanged, and return a reason code indicating which rule was violated without revealing the Word_List.
3. THE API SHALL enforce the per-Account publish limits of Requirement 6 and the per-Account challenge limit of Requirement 9, and SHALL apply the same retry-after behavior to both.
4. WHEN a signed-in Player submits a Report on a Published_Item, THE API SHALL hide that item from the Gallery, the Leaderboard, and the ranked opponent pool within 5 seconds and keep it hidden until the Owner restores or takes it down.
5. THE API SHALL accept a Report only on a Published_Item or a Handle, and SHALL reject a Report that names a match or Replay with an error indicating that matches cannot be reported.
6. IF a signed-in Player submits a Report on a Published_Item that the same Account has already reported, THEN THE API SHALL reject the Report, keep the existing Report unchanged, and return an error indicating a duplicate Report.
7. WHEN a signed-in Player submits a Report, THE API SHALL allow at most 5 Reports per Account per rolling 24 hours.
8. WHEN the Owner takes down a Published_Item, THE API SHALL remove it from the Gallery, the Leaderboard, and the ranked opponent pool and store a takedown record containing the item, the date and time, and a reason code.
9. WHEN the Owner restores a reported item, THE API SHALL return it to the Gallery and the Leaderboard with the Rating of its Latest_Revision unchanged, and make it eligible for the ranked opponent pool again.
10. WHEN the Owner reviews a Report, THE API SHALL let the Owner mark that Account's recent `submitted` matches for re-check, and the re-check itself is defined in Requirement 21 (Later_Phase), and the first release SHALL record the mark and run no re-check.
11. WHILE a Player's Published_Item is hidden or taken down, THE App SHALL show that Player a message stating the item's status (hidden pending review, or taken down) and its reason code, worded neutrally without naming the reporter.
12. THE Worker SHALL send no Report, Published_Item, Handle, or display name content to any third-party moderation service.
13. WHEN a request to review Reports or perform a takedown arrives without valid owner credentials, THE Worker SHALL refuse it and change no data. Owner credentials SHALL be kept outside the repository.
14. IF a rate limit is exceeded, THEN THE API SHALL reject the request without performing the action, change no stored data, and respond with a retry-after value in whole seconds that is at least 1 and at most the remaining length of the limit window.

### Requirement 13: Untrusted code safety

**User Story:** As the Owner, I want all Player code to stay in the Sandbox, so that the host and other Players are protected.

#### Acceptance Criteria

1. THE Worker SHALL execute Strategy code only inside the QuickJS Sandbox and SHALL NOT execute Strategy code through `eval`, `new Function`, or Node `vm`. In the first release the Worker executes no Strategy code.
2. WHEN a Strategy run reaches its hard deadline, THE App SHALL terminate the Web Worker hosting the QuickJS Sandbox and create a new Web Worker, regardless of whether the Strategy code responds.
3. IF a Strategy run is terminated at the hard deadline, THEN THE App SHALL discard any partial result from that run, report to the Player that the Strategy timed out, and keep the Player's source code unchanged.
4. THE App SHALL enforce for every Strategy run, and THE Worker SHALL enforce for every server-run Strategy in the Later_Phase, the same limits as the browser Sandbox (`DEFAULT_LIMITS` in `src/core/sandbox/limits.ts`, including a source size of 32 KiB) on source size, memory, stack, guest execution time, result size, and log size, with no limit higher than the browser value.
5. IF a Strategy exceeds any limit in criterion 4, THEN THE Sandbox host SHALL stop the run, return an error identifying which limit was exceeded, and not pass any action from that run to the Engine.
6. WHEN the Sandbox returns an action, THE App SHALL validate the action against the exact allowed shape (permitted action types, exact field set, and field value types and ranges) before the Engine uses it.
7. IF a returned action fails validation, THEN THE App SHALL reject the action, report a validation error indicating the invalid field or shape, and not apply the action to the match state.
8. THE Engine SHALL import no React, Phaser, browser APIs, or QuickJS modules, as verified by an automated import check that fails on any such import.
9. THE Engine SHALL draw cosmetic randomness from a random stream separate from the gameplay random stream, such that consuming any number of cosmetic values leaves the gameplay random sequence for a given seed unchanged.
10. IF server-side Sandbox execution cannot meet the bounds in criterion 4 in the Worker runtime, THEN THE Match_Service SHALL decline to run the Later_Phase re-check or publish validation, report the feature as unavailable to the requesting client, and leave existing match and Account data unchanged.
11. THE API SHALL return a Strategy source to no client other than the owner Account, except for Published_Items with Visibility `public`, whose source is returned through the Gallery and through a Challenge.

### Requirement 14: Request validation and API security

**User Story:** As the Owner, I want every request and stored value validated, so that malformed or hostile input cannot cause harm.

#### Acceptance Criteria

1. WHEN a request arrives, THE API SHALL validate the request body, query string, and path parameters against an exact allowed shape before any processing begins.
2. IF a request contains an unknown key, a value of the wrong type, or a value exceeding its defined maximum size, THEN THE API SHALL reject the request without processing it, return a client-error response containing a generic reason code, and leave stored data unchanged.
3. THE API SHALL enforce a maximum request body size per route: 4 KiB (4,096 bytes) for authentication, Handle, and Report routes; 40 KiB (40,960 bytes) for the publish route; 40 KiB (40,960 bytes) for a single Strategy_Version upload; and 1 MiB (1,048,576 bytes) for Replay submission.
4. IF a request body exceeds the maximum for its route, THEN THE API SHALL reject the request before parsing the body, return a payload-too-large error response with a generic reason code, and leave stored data unchanged.
5. WHEN the API reads data from D1 for a response, THE API SHALL validate the data against the exact shape of the response before returning it to the client.
6. IF data read from D1 fails validation, THEN THE API SHALL return a server-error response with a generic reason code, omit the invalid data from the response, and leave stored data unchanged.
7. THE Worker SHALL perform every D1 access through parameterized queries built with Drizzle, and SHALL NOT concatenate request-supplied values into query text.
8. THE Worker SHALL send a Content-Security-Policy header on every response, and the policy SHALL be compatible with `docs/deployment.md` and SHALL list no third-party origin other than those the Google sign-in redirect requires.
9. WHEN a state-changing request arrives, THE API SHALL verify that the request carries a valid Session and that its origin matches the app's own origin before processing.
10. IF a state-changing request has no valid Session or fails the same-origin check, THEN THE API SHALL reject the request without processing it, return an error response with a generic reason code, and leave stored data unchanged.
11. THE API SHALL return error responses that contain no stack traces, SQL text, or internal identifiers.

### Requirement 15: Hosting and environments

**User Story:** As the Owner, I want one Worker on one origin with controlled deployment, so that cookies are simple and nothing goes live without my approval.

#### Acceptance Criteria

1. WHEN a request path is `/learn`, `/battle`, or any path beneath either that does not match a file in `dist/`, THE Worker SHALL respond with the App entry document from `dist/` with a success status.
2. WHEN a request path matches a file in `dist/`, THE Worker SHALL serve that file as a static asset without applying the SPA fallback.
3. WHEN a `.wasm` file is requested, THE Worker SHALL serve it with the content type `application/wasm`.
4. WHEN a request path begins with `/api/`, THE Worker SHALL route it to the Hono handlers on the same origin as the App, so that cookies are sent without CORS.
5. IF a request path begins with `/api/` and matches no Hono route, THEN THE Worker SHALL return a not-found response and SHALL NOT return the App entry document.
6. THE Worker SHALL bind exactly one D1 database per environment.
7. THE Worker configuration SHALL define exactly two environments: local development using local workerd and local D1, and production.
8. THE specs SHALL run only against the local workerd and local D1 environment, and SHALL make zero network requests to Cloudflare services.
9. THE repository, including `.kiro/`, SHALL contain no Google client secret, Better Auth secret, Cloudflare token, or other credential value.
10. WHEN a production deployment is prepared, THE Owner SHALL inspect the existing `jsarena.com` DNS records before any change, and the change SHALL leave every record unrelated to the App unmodified.
11. IF explicit Owner authorization or Owner-held credentials are absent, THEN THE deployment process SHALL stop before any Cloudflare, DNS, deploy, or paid-service action and SHALL report which of the two is missing.
12. WHEN a deployment completes, THE deployment process SHALL record the commit hash, the Engine version, and the deployment identifier in `docs/release.md`.
13. WHEN a production deployment is requested, THE deployment process SHALL first run all Playwright journeys against a preview deployment, and IF any journey fails, THEN THE deployment process SHALL abort without deploying to production.

### Requirement 16: Data layer and migrations

**User Story:** As a developer, I want a typed schema with reviewable migrations, so that database changes are safe and repeatable.

#### Acceptance Criteria

1. THE Worker SHALL define its D1 schema with Drizzle ORM in a single typed schema definition from which all Migration files are generated.
2. WHEN a developer runs the drizzle-kit generate command after a schema change, THE migration tooling SHALL write one new sequentially numbered SQL Migration file per run, and SHALL write no file when the schema is unchanged.
3. WHEN a developer runs the wrangler migrations apply command, THE migration tooling SHALL apply each unapplied Migration once, in ascending sequence order, and SHALL record each applied Migration by name in the target database.
4. WHEN a Migration that is already recorded as applied is submitted to the same database again, THE migration tooling SHALL skip it, SHALL leave the schema and stored rows unchanged, and SHALL report zero Migrations applied.
5. IF an insert or update would duplicate an existing Handle, THEN THE database SHALL reject the write with a uniqueness constraint error and SHALL leave the existing rows unchanged.
6. IF an insert or update would link a Google subject identifier that is already linked to an account, THEN THE database SHALL reject the write with a uniqueness constraint error and SHALL leave the existing rows unchanged.
7. IF an insert would store a second Replay for a seed that has already been issued with a Replay, THEN THE database SHALL reject the write with a uniqueness constraint error and SHALL leave the existing Replay unchanged.
8. IF a Migration fails while being applied, THEN THE migration tooling SHALL stop without applying later Migrations, SHALL exit with a non-zero status, SHALL display an error identifying the failed Migration, and SHALL leave the database at the last successfully applied Migration with no partial changes from the failed Migration.
9. THE repository SHALL track all Migration files and the Drizzle schema definition in version control, and SHALL exclude local database files and secrets (credentials, tokens, and environment files) through ignore rules.

10. IF an insert would store a second Published_Revision with the same Published_Item and revision number, THEN THE database SHALL reject the write with a uniqueness constraint error and SHALL leave the existing Published_Revision unchanged.
11. THE database SHALL store the Rating on the Published_Revision row and SHALL store no Rating on an Account, Draft, or Strategy_Version row.

### Requirement 17: Dependencies and supply chain

**User Story:** As the Owner, I want trusted, well-tested libraries, so that authentication and routing are not custom code.

#### Acceptance Criteria

1. THE Worker SHALL use Better Auth for every authentication and session operation, and SHALL contain zero hand-written OAuth protocol steps (authorization redirect, token exchange, token validation) and zero hand-written session creation, storage, or expiry logic.
2. WHEN a new dependency is added, THE repository SHALL record it at the latest stable (non-prerelease) version that satisfies the repository's release-age policy, with the exact version resolved in the lockfile.
3. THE repository SHALL install dependencies with pnpm only, and SHALL contain no `package-lock.json` or `yarn.lock` file.
4. WHEN a push or pull request changes the dependency manifest or lockfile, THE security workflow SHALL run a dependency audit that includes the added dependency and its transitive dependencies.
5. IF the dependency audit reports one or more known vulnerabilities at high or critical severity, THEN THE security workflow SHALL finish with a failure status and SHALL list each affected package name and installed version.
6. THE repository SHALL contain no private package registry configuration and SHALL require no registry token or authentication secret to install dependencies.

### Requirement 18: Logging and privacy in code

**User Story:** As the Owner, I want consistent logging, so that I can diagnose Worker problems without leaking data or polluting the browser.

#### Acceptance Criteria

1. THE Worker SHALL write every log entry through Pino, and THE Worker SHALL contain zero direct `console` calls in its production code.
2. THE App SHALL contain zero `console` calls (including `log`, `info`, `warn`, `error`, and `debug`) in browser production code paths.
3. IF a request handled by the Worker fails, THEN THE Logger SHALL record one entry containing the request identifier, the route, the response status, and the error class.
4. THE Logger SHALL replace the values of cookies, authorization headers, tokens, and Strategy source with a fixed redaction placeholder in every log entry, at any nesting depth of the logged object, and SHALL leave the field names visible.
5. WHEN an unexpected error occurs in the API, THE API SHALL respond with a generic failure response that contains no stack trace, no internal error message, and no Strategy source, and THE Logger SHALL record the error, including its class and stack trace, within the same request.
6. IF the Logger itself fails to write an entry, THEN THE API SHALL still send its response to the caller with the same status and body it would have sent had the write succeeded.

### Requirement 19: Accessibility and player-facing text

**User Story:** As a Player using assistive technology, I want the account features to be usable and understandable, so that I can take part fully.

#### Acceptance Criteria

1. THE App SHALL make every sign-in, import, handle, publish, report, challenge, Gallery, and Leaderboard control operable by keyboard alone, with a visible focus indicator on the focused control that has a contrast ratio of at least 3:1 against its adjacent colours.
2. WHEN signed-in state, sync state, publish result, match result, or Verification_State changes, THE App SHALL announce the new status text to assistive technology through a live region within 1000 ms of the change.
3. IF a form field fails validation, THEN THE App SHALL show an error message in text, programmatically associate it with the failing input, and preserve the value the Player entered.
4. THE App SHALL convey Verification_State and sync status as visible text labels, so that each state is distinguishable when all colour is removed.
5. THE App SHALL write player-facing text about learning and gameplay, and SHALL name no infrastructure vendor in that text except on the Google sign-in button.
6. WHILE the Player's motion preference is set to reduced motion, THE App SHALL show no animation or auto-playing movement in any new view.
7. THE App SHALL report zero axe findings of any severity, in `specs/journeys/accessibility.spec.ts`, for every new page and every changed state.

### Requirement 20: Testability and quality

**User Story:** As a developer, I want the feature built test-first with full coverage, so that it meets repository standards.

#### Acceptance Criteria

1. THE repository SHALL place every spec under `specs/`, mirroring the `src/` path of the module it covers, with a file name ending in `.spec.ts` (Node) or `.browser.spec.ts` (Chrome), and SHALL contain zero spec files under `src/` and zero folders named `test`, `tests`, or `__tests__`.
2. WHEN a unit of production code is added or changed, THE repository SHALL contain a spec for that unit that was run and observed to fail for the expected reason before the production change was written.
3. WHILE the specs run, THE specs SHALL execute Worker routes against local workerd and local D1 and SHALL make zero network requests to Google or Cloudflare hosts.
4. THE specs SHALL replace the Google provider with a local test double at the provider boundary only, and SHALL run Better Auth session creation, validation, and expiry unreplaced.
5. THE repository SHALL maintain 100 percent line, branch, function, and statement coverage across all production files, with zero coverage-ignore comments, zero lowered thresholds, and zero production files excluded from the coverage report.
6. THE specs SHALL include property tests (each run with at least 100 generated cases) for Strategy_Version set-union merge convergence, merge idempotence, Elo rating updates (including the zero-sum property of the two Rating changes and exact reversal of both changes), source normalization (idempotence, and equal hashes for sources differing only in line endings or trailing whitespace), Handle validation, and Engine replay determinism.
7. IF a failure condition occurs, THEN THE specs SHALL verify the observable outcome for each of these paths: sign-in unavailable, sync failure, offline queueing, D1 error, rate limit exceeded (including the per-pair limit), pinned revision unchanged after republish, duplicate-hash publish rejection of another Account's live code (including the concurrent two-Account case), no-change republish rejection (code identical to the same item's Latest_Revision), same-owner challenge rejection, superseded-revision Replay rejection, oversized request body, and invalid shape. In the Later_Phase the paths voided result and sandbox-unavailable are added. Each path SHALL have at least one spec asserting the user-visible or caller-visible error indication and that locally saved data is retained.
8. THE specs SHALL verify each of these behaviors with at least one example spec: per-revision Rating isolation (a Ranked_Match changes only the two pinned Published_Revisions, and a new Published_Revision starts at 1200 while older revisions keep their final Rating); only the Latest_Revision on the Ladder (older revisions are absent from the Leaderboard and the opponent pool, and a challenge naming a revision that is not the Latest_Revision is rejected); acceptance of a publish request whose Normalized_Source_Hash equals that of the requesting Account's own older, non-latest Published_Revision (a revert: a new Published_Revision at Rating 1200, whatever the Rating of the older one); rejection of a republish whose Normalized_Source_Hash equals that of the same Published_Item's Latest_Revision with `publish.no-change`, a new revision created by none and every Rating unchanged; rejection of a publish request whose Normalized_Source_Hash equals that of a live public Published_Revision of a different Account in the same language, including when two different Accounts hold or concurrently publish the same code; acceptance of the same source in a different language; acceptance again after the other Account's holders are unpublished or deleted; rejection of a challenge when both Published_Items have the same owner Account; the pair limit counted per Published_Item pair; no Published_Revision created by a Draft save; the Fork_Source stored on the new revision and shown as a "forked from" link with the source owner's Handle; and the Leaderboard tiebreaker order.
9. WHEN the feature is declared done, THE repository SHALL have `pnpm quality`, `pnpm build`, and `pnpm e2e` each complete with exit code 0, zero warnings, and zero errors, run after the last edit.
10. THE new production modules SHALL follow the limits in `docs/standards/core.md`: at most 5 executable lines per method or component, at most 3 parameters, one level of indentation, no `else`, at most 50 lines and two instance variables per class, and at most 10 files per folder.

### Requirement 21: Later phase: server-side validation and re-checking

**User Story:** As the Owner, I want sampled server re-checks of ranked results and sandbox validation at publish time, so that the ladder can reach `verified` status once QuickJS runs reliably on Workers.

This requirement is a Later_Phase and is gated on a QuickJS-on-Workers spike that shows the Worker runtime can meet the limits in Requirement 13. None of its criteria apply to the first release.

#### Acceptance Criteria

1. WHEN a Replay is accepted, THE Match_Service SHALL select the Replay for re-simulation with a sampling probability between 0 and 1 inclusive, configured per deployment, and SHALL re-simulate each selected Replay with the same deterministic Engine and Sandbox limits.
2. WHEN the Owner marks a Player's recent `submitted` matches for re-check, THE Match_Service SHALL re-simulate them regardless of the sampling selection.
3. IF a re-simulation produces a result that differs from the submitted result in winner, final state, or event sequence, THEN THE Match_Service SHALL set Verification_State `voided` and reverse both Rating changes for that result.
4. WHEN a re-simulation produces a result identical to the submitted result in winner, final state, and event sequence, THE Match_Service SHALL set Verification_State `verified`.
5. THE Match_Service SHALL set Verification_State `verified` only for a result whose re-simulation completed and matched the submitted result.
6. THE Match_Service SHALL run each re-simulation with the same limits on source size, memory, stack, execution time, result size, and logs as the browser Sandbox, with no limit higher than the browser value.
7. IF a re-simulation exceeds a limit or the Sandbox fails, THEN THE Match_Service SHALL keep the Verification_State and Rating unchanged, log the failure through the Logger with the Replay identifier and failure reason, and make the Replay eligible for another re-simulation attempt, with at most 3 attempts per Replay.
8. IF a Replay's recorded Engine version is not supported by the Match_Service, THEN THE Match_Service SHALL skip re-simulation, keep the Verification_State and Rating unchanged, and log the skip through the Logger with the Replay identifier and Engine version.
9. WHEN the API receives a publish request, THE API SHALL run the Strategy in the server-side Sandbox within the Sandbox limits and SHALL accept it only if it returns a valid action shape.
10. IF the server-side Sandbox run fails, exceeds a limit, or returns an invalid action shape, THEN THE API SHALL reject the publish request with a reason code identifying which of those failed and SHALL leave existing Published_Items unchanged.
11. IF server-side Sandbox execution cannot meet the bounds in Requirement 13 in the Worker runtime, THEN THE Match_Service SHALL decline to run the re-check or publish validation, report the feature as unavailable to the requesting client, and leave existing match, Rating, and Account data unchanged.
