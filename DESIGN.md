# How SIGRAM looks, and why

SIGRAM is a working tool of a public administration. It is used all day by people who file, search, print and count. It should look like the State's own software: calm, exact, the same on every screen. The references are the French State's design system (DSFR) and GOV.UK, read in their source, not imitated from memory.

Read this before changing a screen. If a change needs a rule broken, change the rule here first.

## Where things are

| What | Where |
|---|---|
| Colours, corners, shadow, widths, durations | the tokens at the top of `src/renderer/styles.css` |
| The design of every part: frame, sidebar, buttons, fields, tables, dialogs | `src/renderer/gov.css`, in numbered sections |
| What belongs to one module only | `inv/inv.css`, `stamp/stamp.css`, `copy/copy.css` |
| Words, in three languages | `src/renderer/i18n.js`, and `L(fr, ar)` in the inventory |

`gov.css` is the only place that decides how a button, a table or a field looks. A module may place them, never restyle them.

## The rules

**Colour.** White page, black text, one green (`--accent`). Green marks the main action, the current place and the rule under a table's head, nothing else. Gold is for something waiting, red for something wrong or destroyed. The four section colours (01 to 04) appear only as a small bar, square or shield, because staff know the sections by them. A state is never said by colour alone: there is always a word.

**Type.** Public Sans, Noto Sans Arabic in Arabic. Five sizes: 13 for secondary text, 14 for everything, 16 for a section, 18 for a dialog, 28 for a page or a headline figure (22 when the window is small). 12 only in the bar at the top and the small labels of the sidebar. Figures line up (`.num`). Only the first word of a title takes a capital, never the whole title.

**Space.** Multiples of 4. Lines separate things; boxes do not. A box is for something that can be picked up: a dialog, a menu, a stamp.

**Corners and shadow.** 2 px everywhere. Only people (initials) and the emblem are round. Shadow only under menus, dialogs and notices.

**One main action per page.** One filled green button. The others are outlined; the rarest go in the "…" menu.

**Movement.** The emblem opens on the sign-in screen. Elsewhere, 120 to 280 ms, only to show where something came from, and nothing for people who asked Windows for less movement.

## Not here

Gradients, glows, glass, big rounded corners, an icon in a coloured tile, coloured pills, cards inside cards, a card around a single figure, decoration drawn behind text, key names printed on buttons, a title repeated in a second language, an explanation under something already clear.

## Words

- A button says what it does: "Classer sous ce numéro", not "Valider".
- A question is the title of its dialog, what will happen is under it, and the button repeats the verb.
- An error says what is wrong and what to do, next to the field when there is one, otherwise in a red notice that stays 8 seconds.
- An empty list says what will appear there and offers the action that fills it.
- Numbers agree with their noun: 0 bien, 1 bien, 2 biens.

## Before calling a screen finished

1. Photograph it at 1040×640 (the smallest window), 1366×768 and 1920×1080, in French and in Arabic.
2. Beside the reference, name the five worst things. Fix them. Again.
3. For each element ask what it tells the reader. If nothing, take it out.
4. Go through it with the keyboard only: everything can be reached, focus is visible, Escape closes one thing at a time, and focus returns to where it was.
5. Run axe-core (WCAG 2 A and AA) on it: no findings. Nothing scrolls sideways, nothing is cut without "…".
