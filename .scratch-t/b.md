## Parent

Show booking description in the owner's upcoming meetings list (#12)

## What to build

Each meeting in the owner's upcoming meetings list shows its **booking** description in a collapsed section that the owner can expand and collapse again. The section uses a native disclosure element, so keyboard and screen reader support come built in. Long text wraps inside the expanded section without truncation. The UI keeps the booking description distinct from the meeting type description.

## Acceptance criteria

- [ ] Each meeting in the owner's list has a description section that is collapsed by default.
- [ ] The owner can expand and collapse it with the mouse and the keyboard.
- [ ] After a visitor books a slot in the existing booking flow, the description isn't visible until the owner expands that meeting, and it then shows the text the visitor entered.
- [ ] Long descriptions wrap inside the expanded section.
- [ ] The meeting type description is not shown in this section.
- [ ] `mise run check` passes.
