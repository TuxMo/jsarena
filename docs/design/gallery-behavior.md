# Gallery Behavior Contract

## Purpose

Gallery is the public discovery surface for published monsters. It is distinct from Monster Lab: Gallery finds playable community bots, while Monster Lab creates procedural appearances.

## Eligible results

- A result is public, active, visibly moderated, and owned by an active account.
- A bot does not need a verified match to appear.
- A bot is Ranked only when its current revision has a non-voided rating record from an authoritative verified match.
- Submitted, local, voided, and superseded-revision matches never create ranks, wins, match counts, or history.

## Search

- Search matches display name, owner handle, and description without case sensitivity.
- Leading and trailing whitespace is ignored.
- An empty search shows all eligible results.
- Search accepts at most 100 visible characters. Invalid input is explained beside the control and is not sent.
- Applying search starts again at the first result page.

## Filters

- Silhouette choices are All, Skeleton, Ghost, Blob, and Imp and use the persisted appearance recipe.
- Competitive choices are All, Ranked, and Unranked.
- Ranked means the current revision meets the authoritative verified-record rule above.
- Changing either filter starts again at the first result page.

## Sort order

- Newest orders first-published time descending, then stable item ID ascending.
- Highest rated orders rating descending, first-published time ascending, then item ID ascending. Unranked bots retain their launch rating and may appear in this ordering; the badge still says Unranked.
- Most wins orders verified wins descending, verified matches descending, first-published time ascending, then item ID ascending.
- Most played orders verified matches descending, verified wins descending, first-published time ascending, then item ID ascending.
- Changing sort starts again at the first result page.

## Result cards

- Every card shows the procedural portrait, display name, owner handle, optional description, truthful Ranked or Unranked badge, rating, first-published provenance, fork provenance when present, and a View action.
- Ranked cards additionally show verified wins and verified match count. Unranked cards show neither fabricated zero-value competitive history nor a false rank.
- Long names, handles, and descriptions wrap without obscuring the portrait, badge, or action.

## Pagination and consistency

- Every request carries the complete normalized search, filter, and sort selection.
- A cursor belongs to exactly that selection and sort order; changing controls discards it.
- Cursor ordering uses the selected sort keys plus item ID, so an unchanged result set cannot duplicate or reorder an item between pages.
- The empty state distinguishes no published monsters from no matches for the current controls.
- Loading another page preserves already rendered results. A later-page failure preserves earlier results and offers retry.

## Responsive behavior

- Desktop presents the controls in one framed discovery bar and uses the approved two-column card family when space permits.
- Tablet wraps controls intentionally while retaining labels and touch targets.
- Mobile stacks controls, renders one card per row, and keeps portrait, status, and View action visible without horizontal scrolling.

## Accessibility

- Search has a persistent visible label.
- Filters and sort are native labelled controls grouped as Gallery controls.
- Result updates use the existing remote status announcements without moving focus.
- Empty and failure messages are text, not decorative imagery.
