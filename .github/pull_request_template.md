<!-- Title: a Conventional Commit subject, such as "fix(api): handle an empty response". -->

## Behavior

<!-- What changes for the calendar owner, visitors, or developers, and why. Link the issue: "Closes" or "Related to" and its number. -->

## Verification

<!-- Choose the checks by the consequences of a mistake: see "Depth of checking" in REVIEW.md. After each push, check again and update the commit and the links. -->

**Checked commit:** <!-- Full SHA of the pull request's last commit. -->

| Command or steps | Result | Run |
| --- | --- | --- |
| `mise run check` | <!-- passed, or the failing gates --> | <!-- link to the Quality gates run for this commit, or "local" --> |
| Running app check: <!-- names of the main and adjacent scenarios --> | <!-- result on the base commit and on the head commit --> | <!-- link to the Running app check run for this commit --> |

<!-- Add a row for each other check: a test that failed before the change, both sides of a changed booking boundary, steps in the running app. -->

**Not verified:** <!-- What you could not check and why, or "nothing". -->

<!-- For the person who merges. Authors and agents leave it unchecked. Clear it after each push. -->
- [ ] The `running-app-<SHA>` artifact is for the current head commit, and I opened its report.

## Risk

**Level:** <!-- low, medium, or high, by the consequences of a mistake. The number of changed lines is not a reason. -->

**What could break:** <!-- The behavior that could fail, and under which conditions. -->

**Who it affects:** <!-- The calendar owner, visitors, or developers, and how they would notice. -->

**Access to code or secrets:** <!-- "Unchanged", or what changes in workflow permissions, triggers, or secrets, with a link to a person's separate decision. -->

## Rollback

**Undo in Git:** <!-- The command, such as `git revert <sha>` for each commit, newest first, in a new pull request. -->

**Check that the behavior is back:** <!-- The command or steps, and the result to expect after the revert. -->

**Data:** <!-- "Not affected", or which bookings, meeting types, or time zone settings change, whether undoing the code is enough, and what else to do if it is not. -->
