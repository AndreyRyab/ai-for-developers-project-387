## Parent

Show booking description in the owner's upcoming meetings list (#12)

## What to build

The owner's upcoming meetings response includes the **booking** description for each meeting, taken from what the visitor entered when booking. The description appears only in this owner response and never in public availability. The API contract, generated OpenAPI output and frontend SDK change together. The stored booking record always carries a description, so the response can never contain `undefined`.

## Acceptance criteria

- [ ] The upcoming meeting model in the API contract has a required `description`, and the generated OpenAPI output and SDK are regenerated in the same change.
- [ ] After booking a slot with a known description, the upcoming meetings response includes that description on the correct meeting.
- [ ] The public availability responses don't contain the description.
- [ ] The in-memory bookings type no longer treats `description` as optional.
- [ ] `mise run check` passes.

## Blocked by

None (can start immediately)
