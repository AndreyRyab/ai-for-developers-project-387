# Review criteria

The pull request review workflow passes this file to the reviewer. The terms come from [GLOSSARY.md](GLOSSARY.md). A change that breaks a rule below is a `must-fix` finding, unless the linked issue asks for the new behavior.

## Depth of checking

Choose the depth by the consequences of a mistake. The number of changed lines does not set the risk: one line can open a slot that is already booked.

| Change | Check before the merge |
| --- | --- |
| Text, such as a button label | It matches the issue and displays correctly in the app |
| Available slots or booking confirmation | The main scenario, overlapping bookings, and the cases next to each boundary |
| GitHub Actions permissions, triggers, or secrets | What changes in access to code and secrets. A person decides on it separately, and the pull request links to that decision |

For any other change, use the row with the closest consequences.

## Base time zone

- Working hours, weekdays, dates, and displayed times use the base time zone. The time zone of the server, the visitor's device, or the test machine never decides them.
- Only the deployment or the first visit by the calendar owner sets the base time zone. Later visits do not change it, and a visitor's request never sets it.
- Code that steps through dates or slots stays correct when the UTC offset changes inside the booking window. Adding 24 hours is not the same as moving to the next date.
- The page shows the base time zone next to dates, in the booking dialog, and in the confirmation.

## Slots

- The booking window is today and the following 13 dates.
- A slot starts on a quarter hour, Monday through Friday, now or later. The full duration of the meeting type fits within 09:00–18:00. Ending exactly at 18:00 is allowed.
- Intervals include their start and exclude their end. A meeting can start at the moment another one ends.
- A booking blocks overlapping slots of every meeting type, not only its own. An occupied slot is never offered or accepted for another booking.

## Confirming a booking

- The API checks every rule again when it confirms. Checks in the web app are a convenience.
- The overlap check and the insert run with no `await` between them, so two visitors cannot book overlapping intervals.
- Opening the booking dialog holds nothing ([ADR 0002](docs/adr/0002-confirm-bookings-without-holds.md)).
- After a conflict, the page says whether the start passed or another booking took the time, refreshes availability, and keeps the visitor's title and description.

## Privacy

- Responses and pages for visitors show a booking only as an occupied interval. The title, description, and meeting type of a booking never reach another visitor, including through error messages and logs.

## Two views of one booking

- A booking leaves the calendar owner's upcoming meetings at its start. For visitors, its interval stays occupied until its end.

## Contract and tests

- A change to a request, response, or status code starts in `spec/main.tsp`, and the API returns what the contract declares. The web app calls the generated SDK.
- A changed booking rule has a test on both sides of its boundary, such as a meeting that ends at 18:00 and one that would end later.
- Tests set the current time and the base time zone, so they pass on any date and machine. The scenarios in `e2e/` run the real server, which uses the real time, so they take dates and slots from the page instead.

## Findings

- Each finding names the file, the line, the conditions that trigger the defect, and its consequence for the calendar owner, visitors, or developers.
- Report only confirmed defects. When there are none, say so directly.

## Do not report

- Anything `mise run check` already catches: lint, formatting, types, stale generated files, dependency and secret scans.
- Known limits of this release: no accounts or roles, no cancellation or rescheduling, no external calendars, and data that resets on restart.
- Style preferences without a rule in this file, `AGENTS.md`, or an ADR.
