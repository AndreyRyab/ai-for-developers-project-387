<!-- Title: a Conventional Commit subject, such as "fix(api): handle an empty response". -->

## Behavior

<!-- What changes for the calendar owner, visitors, or developers, and why. Link the issue: "Closes" or "Related to" and its number. -->

## Verification

<!-- Check only what you did. Remove the lines that do not apply. -->

- [ ] `mise run check` passes. Failing gates:
- [ ] A test covers the change, and it failed before the change.
- [ ] A changed booking rule has a test on both sides of its boundary ([REVIEW.md](../blob/main/REVIEW.md)).
- [ ] A contract change starts in `spec/main.tsp` and includes the output of `mise run generate`.
- [ ] Tried in the running app. Steps and result:

**Not verified:** <!-- What you could not check and why, or "nothing". -->

## Risk

**Level:** <!-- low, medium, or high -->

<!-- What could break, who would notice, and how: a failed check, a log, a page. Consider the base time zone, overlapping bookings, visitor privacy, the API contract, and workflow permissions or secrets. -->

## Rollback

<!-- Keep the line that applies. Add what a revert does not undo: Render settings, secrets, labels, published releases. -->

- **Revert:** `git revert` this pull request's commits in a new pull request. Render deploys it after the checks pass.
- **Urgent:** in Render, open **Deploys** and roll back to the last good deploy, then revert as above. A rollback turns off automatic deploys, so turn them on again in **Settings**.
- **No app change:** the change affects only documentation, tests, or workflows. Revert the commits. Render still redeploys the app.

<!-- Every deploy and rollback restarts the app and deletes all bookings and added meeting types. -->
