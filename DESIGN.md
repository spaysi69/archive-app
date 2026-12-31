# How SIGRAM looks, and why

SIGRAM is a working tool of a public administration. It is used all day by people who file, search, print and count. It should look like the State's own software: calm, exact, the same on every screen. Its layout follows the French State's design system (DSFR) and GOV.UK, read in their source, not imitated from memory. Its face is the commune's: everything drawn comes from the emblem of Ait Melloul, and from nothing else.

Read this before changing a screen. If a change needs a rule broken, change the rule here first.

## Where things are

| What | Where |
|---|---|
| Colours, corners, shadow, widths, durations | the tokens at the top of `src/renderer/styles.css` |
| The design of every part: frame, sidebar, buttons, fields, tables, dialogs | `src/renderer/gov.css`, in numbered sections |
| The pictograms and the larger drawings | `src/renderer/icons.js` |
| The lattice, the sign-in edge, the Arabic title font | `src/renderer/assets/zellige*.svg`, `bank-v.svg`, `fonts/` |
| What belongs to one module only | `inv/inv.css`, `stamp/stamp.css`, `copy/copy.css`, `lights/lights.css` |
| Words, in three languages | `src/renderer/i18n.js`, and `L(fr, ar)` in the inventory |

`gov.css` is the only place that decides how a button, a table or a field looks. A module may place them, never restyle them.

## The emblem, part by part

Each part has one place in the app and one meaning. A new drawing starts from this table; what is not in it is not used.

| In the emblem | In the app |
|---|---|
| The drawing itself: a dark outline, one flat colour inside | Every pictogram. 24 grid, outline 2, round ends and joins; `i-b` is the part that takes the flat colour (`--i2`). No other icon set, no emoji. |
| The shield: white crossroads on green, a charge in each field | The lattice behind the green frame (sidebar, page heads), clearer on the sign-in and lock screens, pale as the desk under a sheet of paper. |
| The shape of the shield | The four sections of the inventory, 01 to 04. Nothing else is a shield, except protection. |
| The river | The wave that ends the green on the sign-in screen. Only there: page heads end in a straight line. |
| The ribbon, yellow over blue | The current place in the sidebar. |
| The whole emblem, faint | The empty ground around the map of Streetlights. Only there. |
| The crown, the book, the cog, the star, the garland | Home, the archives, the machines, what is followed, "nothing left to do". |
| Green, blue, yellow, red (`--em-*`) | The flat colour inside a pictogram or a drawing: kinds of document, sections, headline figures. Never text, never a background. |
| The hand of the commune's name in Arabic | Alexandria, for Arabic titles only. |

## The rules

**Colour.** White page, black text, one green (`--accent`). Green is the frame around the page, the main action, the chosen line and the rule under a table's head. Gold is for something waiting and for the search button on the green field; red for something wrong or destroyed. The four section colours (01 to 04) appear only as a small bar or shield, because staff know the sections by them. A state is never said by colour alone: there is always a word.

**The green field.** Every page opens with the same green band, 80 px high (64 in a low window), level with the sidebar's head: pictogram of the place, title, one line under it, the actions at the end. On it the main button is white, the others a white line, a search field white.

**Pictograms.** 16 px in a button, 18 to 20 in a list or a menu, 24 in a dialog's title, 36 in a page head. One beside a word, never instead of it, except for close, more, print and search. The colour of a kind of document is the same everywhere (`HUE` in `icons.js`).

**Type.** Public Sans, Noto Sans Arabic in Arabic. Five sizes: 13 for secondary text, 14 for everything, 16 for a section, 18 for a dialog, 28 for a page or a headline figure (22 when the window is small). 12 only in the bar at the top and the small labels of the sidebar. Figures line up (`.num`). Only the first word of a title takes a capital, never the whole title.

**Space.** Multiples of 4. Lines separate things; boxes do not. A box is for something that can be picked up: a dialog, a menu, a stamp.

**Corners and shadow.** 6 px on controls, fields and boxes, 10 px on windows. Only people (initials) and the emblem are round. Shadow only under menus, dialogs and notices.

**One main action per page.** One filled green button. The others are outlined; the rarest go in the "…" menu.

**Movement.** The emblem opens on the sign-in screen, and draws itself when the telephone application opens. Elsewhere, 120 to 280 ms, only to show where something came from, and nothing for people who asked Windows for less movement.

**The map.** Only in Streetlights. The satellite image is the page, cut to the commune's outline: around it is only the page's own ground, with the commune's emblem faint at the bottom right. Over it, only white lines (the commune's limit, thicker than the quarters), white names with a dark edge, and the poles. A state has its own shape as well as its colour: white circle to check, green circle working, red triangle faulty, yellow square under repair; the blue lozenge is a transformer, the blue upright box an electrical cabinet. Four white corners frame a place the satellite image or street photos show and nobody has confirmed: it is a question, not a pole, so it never has a colour of its own; over the whole commune it shows only when asked for. The streets without lighting are an orange line, only while that view is on. A chosen pole has a white ring. What is outside the chosen quarter is paler, not hidden. A faulty or repaired transformer or cabinet keeps its shape and takes the colour of its state. The quarter being looked at has a thick white border, and the rest of the commune is darkened. While a border is being pulled it is yellow, with white squares at its corners and yellow dots in the middle of its sides. A chosen pole gets a yellow ring with a dark edge. Pale blue lines go from a cabinet to the poles it feeds, only while that cabinet or one of its poles is open.

## Not here

Gradients, glows, glass, big rounded corners, an icon in a coloured tile, coloured pills, cards inside cards, a card around a single figure, a picture behind running text (the lattice stays in the frame, two tones apart at most), a second pattern, key names printed on buttons, a title repeated in a second language, an explanation under something already clear.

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
5. Open every menu and window on it, with each account: a missing import only shows when it is clicked.
6. Run axe-core (WCAG 2 A and AA) on it: no findings. It cannot read text over a pattern: replace the lattice by its lightest colour first. Nothing scrolls sideways, nothing is cut without "…".

## On the telephone (`terrain/`)

Used standing in the street, one hand, in full sun or at night, sometimes with gloves. The map is the page; the pole in hand is in the panel at the bottom, under the thumb. Two answers, 60 px high; nothing that is touched is under 44 px. Text from 16 px, 14 for what comes second. The night screen is dark because lamps are checked at night. After an answer the next pole comes by itself, every answer can be undone, and a panel that changes by itself takes no answer for half a second. The accuracy of the GPS is always on the screen, never better than what the phone claims.

The opening (`opening.js`, `film.js`) is the film of the computers in three seconds: the roads meet, the emblem is inked and painted, the commune's name is written, then the emblem goes to its place in the green bar. It never delays the work: the map is read behind it, a tap ends it, it does not come back within two minutes (the camera makes Android close the page), and it is a still image for people who asked for less movement or when the telephone cannot draw it.

Choices are touched, not typed or unrolled: the record card offers its values, a number can still be written. What was just done is said above the panel, where the thumb already is, with its undo. A fault asks for its photo before the next pole. The panel can be pushed aside for the next pole and a sheet pulled down to close it, always besides a button that does the same; the telephone's back closes what is open. The pictograms are those of the computers.
