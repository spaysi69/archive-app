# SIGRAM — Commune Ait Melloul

**Système intégré de gestion des ressources, des archives et du matériel** (formerly *Archive*). Desktop software for Windows. Current version: **1.30.1** (see `VERSION`). The installer in this folder holds 1.30.0: a new computer goes straight to the sign-in, then offers the latest version.

The installer and the program file keep their first names (`Archive-Setup`, `Archive.exe`) so that existing installations update in place and keep all their data.

## Install

**Recommended: one command, no blue Windows warning.** Open PowerShell (Windows key, type *PowerShell*, Enter) and paste:

```
irm https://raw.githubusercontent.com/spaysi69/archive-app/main/install.ps1 | iex
```

It downloads the latest installer, checks its SHA-256 fingerprint against the one published here, and opens it. The same command also updates an existing installation.

Or take the installer from the **Releases** page (on the right): download the latest `Archive-Setup-x.y.z.exe` and double-click it. Because the app is not code-signed yet, Windows may show *"Windows protected your PC"*: click **More info**, then **Run anyway**.

Without a release: click the green **Code** button, **Download ZIP**, unzip it, and double-click **Install.bat**. It joins the two installer parts and starts the installer.

## Update

From version 1.7.0 on, Archive updates itself: when a new version is published it says so, and **Mettre à jour** (account menu, or Settings → *Mises à jour*) downloads it, verifies it and restarts Archive, with no Windows warning. Documents, accounts and settings are kept.

From 1.8.0 on, an update downloads **only the files that changed** (usually a few hundred KB instead of the whole 118 MB installer). The list of files and their fingerprints is in `updates/manifest.json`, and each file is kept once, compressed, in `updates/files/`. The whole installer is only fetched again when the engine underneath (Electron) changes.

By hand: download the new `Archive-Setup-x.y.z.exe` and open it. It finds the copy that is already installed, shows the installed version next to the new one, and updates it in place. Your documents, the register, the API keys and the settings are kept. Archive is closed during the update if it is open.

For a quiet update with no windows, run `Archive-Setup-x.y.z.exe /S`. Archive starts again by itself when it is done.

## The telephone application, redrawn (2.0)

For the street only (*Éclairage public*, telephones): nothing changes on the computers.

- **The commune's emblem draws itself when the application opens**, as on the computers, in three seconds, by day or by night,
  then takes its place at the top of the map. A touch goes straight to the map.
- **After a fault, the photo is offered at once**, then *Suivant* for the next pole.
- **The kinds of fault have their pictograms**, and the record card is filled by touching: lamp, power, support, height.
- **What was just recorded is said just above the buttons**, with *Annuler* under the thumb. A ring on the map shows the pole answered.
- **Push the panel left or right** to change pole; pull a page down to close it; the telephone's *back* closes what is open.
- The menu shows **what was done today**: poles checked, faults, photos. The list of quarters starts with the one you are in and
  shows how far each has got.
- With its first map, the telephone offers to keep the satellite image, so that the street no longer needs the internet.
- Telephones already linked take the new screens by themselves, the next time they are opened with a network, and keep their
  work. To have the new opening screen of Android as well, install the application again over the old one.

## What changed in 1.30.1

- **Fewer questions to the internet service.** SIGRAM asked every ten seconds whether another computer had recorded something,
  even at night. It now asks every fifteen seconds for the person looking at it, every minute when it is behind another window,
  and every five minutes when the computer is locked or nobody uses it. Whoever comes back has the news within seconds.
- What you record still leaves at once, and only the lines that changed are sent.

## What changed in 1.30.0

- **The electrical cabinets are on the map.** The cabinets of the commune's audit of early 2025 come with this version, each in its
  quarter with its own number. Its sheet shows what the auditor found: earthing, protection, door, cables, meter and reading,
  measurements, remarks. A cabinet you had already placed keeps its number, its state and its photos and receives the audit.
- **Dashboard, *Armoires*.** The cabinets to put right, the gravest first, for one finding or for all. The list prints with a code
  that leads to each cabinet, and opens in Excel. A cabinet marked *En service* since the audit leaves the list.
- **Dashboard, *Électricité*.** The electricity contracts and their bills by quarter: cost of each year, kWh, average price, the
  largest contracts and the largest rises. An amount that cannot be right is marked *à vérifier* and is in no total until it is
  corrected. The next bills are written there too. On a cabinet, *Relier un contrat* says which contract pays for it.
- **Dashboard, *Avenues*.** The lighting columns counted along the avenues: columns, lamps, cable, height, current.
- The search also finds a cabinet by its audit number, its meter or its contract. The report for the council has the electricity
  bills and the state of the cabinets.
- Your poles, states, photos and links are not touched.
- **A new computer has everything from the first sign-in.** The installer now holds this version: install, type your name and
  password, and the inventory and Éclairage public arrive by themselves. Before, the installer opened an old version that asked
  for a shared folder first. Each account sees the sections the administrator gave it.

## What changed in 1.29.0

- **A real Android application for the street.** The code shown by *Téléphones* now offers to download *SIGRAM Terrain*,
  install it, and open it already linked. It has its own icon and keeps the screen lit. iPhones go on with the page.
- **What each telephone did.** In *Téléphones*, *Activité* shows for each phone the poles checked, the faults, the photos and
  every action with its hour, for today, a week, a month or since the start. A click on a number goes to the pole; *Enregistrer
  pour Excel* saves the list. The history of a pole says which phone it came from. The record starts with this version, and
  a phone that is removed keeps its record. The telephones record the work done, never the way walked.
- **Work sent by a telephone is always written.** When another computer was recording at the same instant, SIGRAM could say it had
  received the work of a telephone without writing it. It is now written every time.
- *Activité* is kept on the computer where the telephone is linked, like the list of telephones.
- Older Android telephones show the map and take photos properly.

## What changed in 1.28.0

- **Selecting**: Shift + click ticks every line from the last one ticked to this one; Ctrl + click on a line adds it. Above 600 lines,
  « Sélectionner les … » takes the whole list.
- **Imprimer la liste**: any selection, in every tab of Biens, prints as « Situation des biens »: number, designation, quantity, section,
  situation, place, condition, last paper and value, with a total and a summary by situation.
- **Vehicles and machines (section 03)** no longer have a label of their own: the plate identifies them. It is shown in the list, on the
  sheet and on the papers, and finds or counts a vehicle when typed. Their number and QR code stay in the register. Those without a plate
  are listed (« Véhicules sans immatriculation ») and are a step of the Feuille de route.

## What changed in 1.27.1

- **Licences et consommables**: the button now asks for the category, not the place: « Classer dans une catégorie ». Each line has its
  own (licences et logiciels, consommables informatiques, fournitures de bureau, autres fournitures), suggested from its name, or one
  for all. A line can be marked used up or expired, or returned to its section as a durable bien.
- **Bordereau de rectification**: it says the category of each line. A line that has its bordereau already keeps the same number; the
  paper is brought up to date and printed again.

## What changed in 1.27.0

- **Licences et consommables**: one button, « Où les mettre maintenant ? », for one line, some or all. In the store, in a service, used up, or
  back in its section: the register is put right at once, the bordereau de rectification is printed, and it says what to write on
  the paper register. The list shows where each line is now.
- **Feuille de route**: every line has the button that does it. The days of the visits are proposed and a notice printed for each service,
  the folders get their labels, prices are typed one under the other, the paper register is written page by page, the
  proposal for reform opens with the biens ticked, the signed sheets go to the scanner.
- **Done by itself**: what a button did is ticked. A paper to be signed waits, « Imprimé », until it is said to be signed. What is
  finished goes to the bottom.

## What changed in 1.26.0

- **A bien moved to another bureau of the same service**: staff scan its label, tap the green button, choose the bureau and type the code of their
  service once (the phone keeps it). The declaration waits in Biens, « Déplacements »; the register changes only when the
  inventory manager has seen the bien there, by scanning it with their own phone or from the desk. From one service to another, a
  bordereau de transfert is still required.
- **Two papers**: the list to carry through the bureaux, and the month's « État des déplacements internes ».
- **Codes**: one per service, printed on a sheet for its head, and one for the manager. They can be changed or closed at any time.

## What changed in 1.25.0

- **Bordereau de rectification du registre**: the paper for supplies written by mistake with the durable biens. It says where each
  one was, where it goes and why; the manager and the Président sign it. No text sets a form for it, so it says it is internal.
- **Every slip of the commune is a « bordereau »** (بيان), no longer a « bon »: transfer, return, repair, final exit, streetlights.
  Suppliers' papers keep their name (bon de commande, bon de livraison). Numbers do not change.
- **The QR code of the guide opens a page**: the texts, the path of a bien, the papers and who signs them.
- **The QR code of an item's sheet**, and the one shown beside it on screen, open its page too.

## What changed in 1.24.0

- **The papers follow the texts** (loi organique 113-14, décret 2-17-451). « Bordereau de reclassement » is withdrawn: no text
  provides for it. Licences and consumables stay in their list, and the yearly statement shows them apart, as stocks.
- **The Président signs what commits the commune**: the yearly statement, the closing report of the inventory, the proposals of
  réforme, losses and thefts, the final exits, and the arrêtés as before. The other slips are internal and do not need it.
- **Selling, giving or handing over a bien** asks for the délibération of the council and the visa of the governor, and prints them.
  The commission gives its opinion; it does not decide. The exit also carries the number of its procès-verbal.
- **The one who receives signs too**: remise, transfer, repair, holder's sheet, sale or gift. The regional courts of accounts ask for it.
- **Fiche de stock**: one card per supply, what came in, what went out; what is left is worked out by the application.
- **Guide de procédure**: a table says, for each paper, the text it rests on and who signs it.

## What changed in 1.23.0

- **The papers to carry are filled in the application before printing** (Documents, Imprimés et états, « Remplir »): feuille de
  passage, feuille de comptage, demande de matériel, carnet de bord, fiche du local, fiche de détenteur, décharge, arrêtés.
  « Vierge » still prints the blank one. Each paper gets **its number by itself**, by kind and by year.
- **What was found is written down afterwards and kept** (Documents, Feuilles): there or not, how many of a lot, condition, a remark
  by bien, what was there and not in the list. Printed again, the paper carries all of it. A count sheet also fills the open
  campaign, so nothing is counted twice. Cancelled papers keep their number.
- **The visit of an office** (Feuille de route) holds its date, who received the visit and a remark by bien. Finishing the office
  completes its feuille de passage.
- **Slips** (transfer, return, repair, loss, reform, exit): « Compléter » writes what was left as a dotted line.
- **New labels in every format**, 100 × 50 mm, 90 × 60 mm and A4, with the QR code, the bar code or both.
- **The page behind the QR codes** has the same look.

## What changed in 1.22.0

- **Campagnes** replaces « Inventaire annuel »: count the whole commune, one service, one office or the store. Several can run
  at once if they do not overlap, and each one can be left and taken up again.
- **Count with a telephone or a hand-held reader** (Campagnes, Terminaux mobiles, Ajouter, then scan the code shown). It works
  without a network, one scan after the other. It says at once whether the bien is at its place, already read, expected
  elsewhere, or not in the register, and takes its condition. The readings arrive by themselves, or by file.
- **Écarts**: missing, moved, incomplete lots, found but not in the register. Each one gets a reason and a decision, and the
  register changes only when the campaign is closed. **Rapport de clôture** in PDF, and everything in Excel.
- **Import an Excel inventory** (Biens, Importer): choose the columns, see what is ready and why the other lines are refused.
  The refused lines can be saved with their reason. The numbers already given are kept, and a copy of the inventory is made before.
- **Exports in real Excel files**: the whole register, the list on the screen with its filters, the movements and the history.
- **Labels of 90 × 60 mm** with the number, a QR code and a Code 128 bar code, or only one of the two. The label is shown before printing.
- **Four rights for the inventory accounts** (Utilisateurs et droits): Consultation, Relevé, Validation, Administration. The
  accounts that exist keep all their rights.
- **Accounting reference** on each bien, and a filter by category.

## What changed in 1.21.0

- **Feuille de route**, under Services: what is left to settle the inventory, in five steps (préparer, vérifier les bureaux,
  retrouver, étiqueter et écrire, clôturer). « Maintenant » at the top says the one thing to do next. Each line says whether
  it is something to print, to keep, to do or to find.
- **The offices in walking order**, one place after the other. The « … » menu of a line moves it up, down, or to another place.
- **The page of an office**: tick what is there (« Tout est là » for all at once), or scan the labels. What is there and not
  in the list is found by the number written on it (45/22), its label or a word, and « C'est lui » puts it in this office. A
  piece of a lot leaves its lot by itself.
- **Part of a lot** (« En partie »), a wrong « C'est lui », a new bien entered by mistake: « Annuler » puts everything back as it was.
- **Bureaux where the register has nothing** are listed under the tour: open one to visit it and note what is found.
- **What the texts ask for is in the route**: the signed arrêté, the biens hors service (nothing thrown away or sold before the
  decision), the numbered pages of the paper register, and the yearly statement to hand over before 31 March.
- **Situation du patrimoine** follows article 119 of décret 2-17-451: 1 January, entries, exits, 31 December, in lines and in
  value. It says how many lines have no known price. The arrêtés, the bordereau de reclassement and the guide name the exact articles.
- A code whose check digit is wrong finds nothing instead of finding another bien.
- **To print**: the sheet of an office or of a whole place, to fill in and have signed, and the whole route on paper.
- The progress is read from the inventory: a bien seen says so on its own page, one not found waits in « Retrouver ».

## What changed in 1.20.0

- **Licences et consommables: where each line was.** The list has a column « Avant »: its section, and the service or what
  the paper register wrote. The page of a line says it too.
- **Bordereau de reclassement**: « Tout sélectionner », then « Bordereau de reclassement ». One paper says that these are
  « matières et fournitures consommables », where each one was and where it goes. Its number is shown beside the line, and
  it is printed again from there or from « Documents ». A line is never written on two papers. A blank one is in
  « Imprimés et états ».
- **Dates typed by hand**: the whole date can be typed, year included. The boxes took the first figure of the year for the
  year (0002) and stopped there.

## What changed in 1.19.0

- **The section Divers has no affectation.** Its lines without a service are no longer counted among « Non affecté » or
  « Service à préciser »: their situation is « Divers », and the filter has it.
- **Licences et consommables**: a list inside Divers for what was written among the computers by mistake (an expired
  antivirus, a cable, a mouse). Select the lines, « Plus », « Ranger dans “Licences et consommables” ». The number already
  printed does not change, and « Remettre dans sa section » puts a line back where it was.
- **Services**: a box for each of the two, and the boxes line up.

## What changed in 1.18.0

- **The inventory can be completed from old registers and a count.** Paramètres, « Importer la reprise… », then the file
  prepared for the commune: it adds the old lines, writes in which office each piece was seen, and splits a lot when its
  pieces are in several offices. No number already printed changes, and what somebody has moved by hand stays where it is.
- **Nothing is lost if the file was the wrong one**: a copy of the inventory is kept just before, and the same file cannot
  be added twice.
- **Services**: « Autre affectation » names the first destinations and counts the others, instead of a long list.
- **Tableau de bord**: a section past 210 lines counts its continuation registers.

## What changed in 1.17.0

- **A new computer goes straight to the sign-in screen.** Install, type your name and password, and work. No shared folder
  to give first, and no accounts made on the computer: admin / admin no longer opens anything. The accounts are the
  commune's, checked over the internet, on every computer.
- **The shared folder is asked for only when it is needed**: the first time someone shares a document, or wants to receive
  one. Both people choose the same folder once. A computer that already works in the commune's shared folder keeps it.
- **The AI key is typed once.** The administrator's computer passes it on, and the others receive it at sign-in. It is never
  shown, and never written on the other computers.
- **The inventory and Éclairage public are the same on every computer.** What one person records appears on the others
  within a few seconds, and two computers never give the same inventory number. The main computer sends what it has once,
  the first time an administrator signs in there after this update; nothing has to be typed or copied.
- **Recording needs the internet** in these two sections. Without it, what is already there can still be read, and the
  application says that nothing was saved.
- **A computer that had started an inventory or a map of its own** receives the commune's instead. What it had is kept next
  to it, in a copy named « avant-partage ».

## What changed in 1.16.1

- **The telephones need no set-up any more.** The commune's letterbox is ready and SIGRAM connects to it by itself: in
  *Téléphones*, give the phone a name, scan its code, and the map and the work travel over the internet. A phone linked
  before this version is shown its code once more.

## What changed in 1.16.0

All of it is in *Éclairage public*.

- **Delete anything**: a pole, a transformer, a cabinet. *Supprimer* is at the bottom of its page, in the right-click menu,
  and on the Delete key. It leaves the map, the lists and the figures. *Annuler* brings it straight back, and *Éléments
  supprimés*, in the « … » menu, keeps everything that was deleted so it can be put back later. A new plan does not bring
  deleted things back, and their numbers are not given again. *Déposer* is still there for a pole removed from the street.
- **Choose several poles** with a frame drawn on the map, or by clicking each one, then change them together: in service,
  faulty, linked to a cabinet, equipment filled in, deleted. Each change can be undone. Holding Shift does it at any time.
- **Cabinets and transformers know their poles.** Link the poles each one feeds: lines show them on the map, and the
  nearest ones can be suggested. A cabinet can be in service, faulty or under repair. When it is out of power, the poles it
  feeds can be marked out with it, and put back with it.
- **Cabinets and transformers have their own lines** beside the map, with a list. A faulty one turns red.
- **Energy on the dashboard**: installed power, estimated use in a year, share of LED, by type of lamp, and the cost once an
  administrator has entered the price of a kWh. It counts only the poles whose power is known.
- **A clear border around the quarter you choose**, with the rest of the commune darker.
- **Stretch a border.** An administrator chooses a quarter, then *Modifier la limite*, and pulls a corner or the middle of a
  side. The quarters next to it follow, and so does the commune's outline when the border goes past it. Nothing changes
  before *Enregistrer la limite*. Poles that end up in the quarter with another quarter's number can keep it or be
  renumbered. *Remettre les limites du plan*, in the « … » menu, puts every border back, and a new plan does not undo them.
- **The satellite image is kept on the computer.** The whole commune at 31 to 36 cm, as sharp as the online one, is
  downloaded once in the background (65 MB, it goes on after a cut), then the map works without the internet. The button
  *Image* chooses between the newest image (September 2025, from the internet) and the one kept here (July 2023, and April
  2022 where that one stops).
- **A telephone in the street.** In the « … » menu, *Téléphones*: give the phone a name and scan its code. The phone then
  shows where one stands on the map, brings up the nearest pole by itself, and one tap says *En service* or *En panne*; also
  photos, new poles, corrected places, what kind of lamp. It works with no network, by day or by night, in French and
  Arabic, and hands its work over in groups, by a small free letterbox on Cloudflare or as a file.
- **The printed papers look like the *Bordereau de réception*** of the inventory, in French and Arabic: *Situation de
  l'éclairage public*, *Bon d'intervention*, *Fiche de tournée*, *Endroits à confirmer*. The names at the top are those of
  the inventory's settings.
- The state of a faulty pole shows at the top of its page, and what removes it is kept apart at the bottom.

## What changed in 1.15.0

- **The commune's plan now comes with the update.** Where a plan has already been loaded, the newer one is put in place
  by itself the first time *Éclairage public* is opened. Everything done here is kept: poles added, moved or taken down,
  numbers, situations, technical sheets, photos, history, and the places already answered. The version from before is kept
  beside it. The plan travels encrypted: only an archive that already has the commune's plan can open it. A new archive
  still loads it once with *Charger le plan*.
- **Only the commune on the map.** The satellite image stops at the commune's outline. Around it, the commune's emblem shows
  faintly.
- **A photo to confirm a place.** *À confirmer* now asks for a photo of the pole before it is added. The photo shows when
  the pole is clicked, and a click enlarges it. Any other pole can have photos too, up to six. They are made smaller, kept
  in the shared folder and included in the daily backup.
- **Right-click on the map** to add a pole, a transformer (*poste de transformation*) or an electrical cabinet (*armoire
  électrique*) at that spot. The number is given automatically, in order, in its quarter: `EP-17-043`, `PT-17-02`,
  `AR-17-01`. Right-click something already there to open it, add a photo, correct its position or take it down.
- The transformers of the plan have a number, a page, photos and a history like the poles. Type `PT` or `AR` in the search
  to list them. They are in the Excel list and in the map for a telephone.

## What changed in 1.14.0

- **Éclairage public (Streetlights).** A new part, beside the inventory: every streetlight of the commune on satellite
  images, with the commune's limit, its quarters and the transformers.
- Each pole has a number of its own: `EP-17-042` is pole 42 of quarter 17. A number is given once and never reused.
- Four situations, each with its shape, its colour and its word: *À contrôler*, *En service*, *En panne*,
  *En réparation*. A fault says what is wrong, whether it is a danger to the public, and who repairs it. Every change is
  kept in the pole's history, with the date, the person and an observation.
- *Modifier la carte*: drag a pole to move it, click beside the poles to add one, undo each step with *Annuler* or
  Ctrl+Z. The arrow keys move the chosen pole by half a metre. Outside this mode nothing on the map can be moved by
  accident.
- *À confirmer*: places where the satellite image or street photos seem to show a pole that the commune's plan does not
  have.
  They are not poles until someone answers: *Oui* adds the pole, *Non* sets the place aside, and the next one comes up.
  *Fiche pour le terrain* prints a quarter's places, each with a code that leads there by telephone.
- *Tableau de bord*: the share of poles working, the open faults, those that are late, the average time to repair, the
  poles that fail again and again, and the figures of each quarter. The administrator sets the repair limits.
- *Bon d'intervention*: a printable work order for a team, with the place of each pole and a code that leads there by
  telephone.
- *Contrôle du quartier*: after a night round, type the numbers that were off or damaged; all the others become *En
  service* in one step, and *Annuler* takes the whole check back. A sheet to carry on the round can be printed.
- In the *…* menu: a report for the council (PDF), the map for a telephone (KML, for Google Earth and other map
  applications), and *Voir les rues sans éclairage*, the streets more than 40 m from any pole of the plan.
- *Fiche technique*: lamp, power, support, height, year and electrical cabinet; for one pole, or for its whole quarter
  at once.
- Look a pole up by its number (`17-42`), its quarter or its street, filter by situation, take one down, export the
  list for Excel.
- The first time, the administrator loads the commune's plan (*Charger le plan*). It stays in the shared folder, for
  every computer, and in the daily backup. The plan is not part of the application.
- The satellite images (Esri) need the internet. Without it the poles, the quarters and the lists still work. Street
  names come from OpenStreetMap, the street photos from Mapillary.
- The administrator gives access account by account: *Utilisateurs et droits* → *Fonctions*.

## What changed in 1.13.11

- **Accounts on Cloudflare.** The administrator can move the accounts from the shared folder to the commune's
  Cloudflare service: *Utilisateurs et droits* → *Transférer sur Cloudflare*. Nothing moves until this is done.
  Everyone keeps their username and password. Accounts are the only thing the application reads from Cloudflare;
  the documents and the inventory stay where they are, and the public inventory is still sent to the QR pages.
- After the move, signing in and unlocking need the internet. A session already open goes on if the internet drops.
- Update every computer **before** the move: an older version can no longer sign in afterwards.
- The passwords themselves are never sent. The shared folder keeps only the service's access key
  (`.archive/accounts-cloud.json`), which the daily backup copies too.

## What changed in 1.13.10

- "Déclarer au magasin" replaces "Vu à l'inventaire": in every list and on a bien's page, biens found to be in the store after all (affecté, en réparation, à réformer, perdu, or taken over from the register without a service) become « Au magasin », their service removed. No bordereau; the history keeps what they were ("Avant : Affecté · Présidence du Conseil"), and « Annuler » puts them back.
- Cachets series: the whole reference is kept (01/2025//SP/CAM: a double slash, a space, and 5P read back as SP); the date de parution is taken from the order's line (C-…/25 · 04/12/2025), so a scan that loses the « PARUTION » header no longer gives the invoice's own date; a total read without its comma is checked against Total HT + TVA.

## What changed in 1.13.9

- "Vu à l'inventaire": in every list, the biens selected (any situation still in the patrimoine) can be marked as seen today in one click, with « Annuler » in the notice. A bien's own page has the button too. It records a count, as the récolement does: the list shows "vu le …" under the État, the filter has "Vus à l'inventaire" and "Pas encore vus", and the QR page says "Vu le …". The bien keeps its service and its situation.

## What changed in 1.13.8

- Biens taken over from the paper register without a service now say what the register writes: "Divers services de la commune" (the register does not say which service; was wrongly called "Bureau non précisé"), "À répartir entre services" (the register names the services and how many each gets), "Autre affectation" (a destination that is not a service: festivities, an annex, a project; the tag shows it), and "Non affecté" (nothing written). Each has its box in the organigramme, its choice in the list filter, and its sentence on the bien's page and on the QR page.

## What changed in 1.13.7

- Organigramme: beside the total of a service that has bureaux, how many of its biens name the service only ("2 sans bureau"). A line "Service seulement, sans bureau" at the end of its bureaux opens them, and the Bureau filter of the list has "Sans bureau précis".

## What changed in 1.13.6

- Cachets, série de documents: a stamp dragged on the back of the sheet lines up by itself with the margins and the middle of the page and with the edges and middle of the other stamp. A purple line shows what it is lined up with; Alt held places it freely.
- The guide lines of the one-sheet page are purple too.

## What changed in 1.13.5

- Cachets, série de documents: the blocks can be dragged by their grip to change the order of printing (or moved with the up and down arrows). Printing follows the list.
- Cachets: "Numériser" beside "Choisir des fichiers", with **Vitre** (one sheet on the glass) or **Chargeur** (the whole stack, one document per page). The scan goes to the series only, never to the archive.
- Archive: the same Vitre / Chargeur choice beside the scan buttons. One choice for the whole app, kept for the next time.

## What changed in 1.13.4

- Cachets, série de documents: a PDF of several pages gives one block per page, each read on its own. Each block is named by the number of its invoice (F-1704158/24). Two pages in a row with the same number are one invoice of two pages: one block, the total read on its last page. One "Copies de chaque document" for the whole series, also in the bar under the list.
- Archive: the AI only ever reads the text the OCR of this computer read, never the page images. That ends the "No endpoints found that support image input" error, and documents that failed with it are read again by themselves. The request is shorter and answers faster. The AI starts on a long scan before its last pages are read.
- The OCR reads several pages at once and finds sideways pages more reliably. AR·FR is the default.
- A new card while scanning: the scanner's name, a sheet being read, the pages received and the time.
- The QR site tells "Bureau non précisé" from "Non affecté".

## What changed in 1.13.3

- Each division of the organigramme shows the total of its services.
- The list of biens has an "Effacer les filtres" button, and "Biens" in the side bar, or "Tous les biens", always opens the whole list.
- The lines taken over from the register without a service have two different tags: **Bureau non précisé** (divers services de la commune) and **Non affecté**.
- A third button above the organigramme, **Pièces à retrouver**: the lots of which the paper register places only some pieces (the counts it gives come to less than the lot, or it says pieces are missing). The bien's page says how many pieces are unaccounted for.

## What changed in 1.13.2

- In Services, every bureau of the organigramme opens the list of its biens. The list of biens has a "Bureau" filter beside the service.
- A bien affected to a service without its bureau is no longer something to fix: it counts in its service, and the reminder is gone from the tableau de bord.
- Above the organigramme, two buttons open the lines taken over from the paper register without a service:
  - **Bureau non précisé**: the lines the register gives to "Divers services de la commune";
  - **Non affecté**: the lines with no service in the register.
  Both are also in the "Situation" filter of the list.

## What changed in 1.13.1

- Cachets in a series read much faster: the computer's own OCR reads first, several documents at once, and finds which way the copier scanned the pages once for the whole series. The AI, when there is a key, is asked only for what the OCR did not find, and is not waited for more than 20 seconds. Six invoices are read in about 20 seconds.
- The date of the Service fait stamp ("Ait Melloul Le") is read on each document: its date de parution, or else the date of the document. It can be corrected on each document.

## What changed in 1.13.0

- Cachets has a second way of working, **Série de documents**, beside **Une feuille**:
  1. Choose the stamps (for example Service fait and Arrêté) and the "certifie que" text, which brings its chef and its article; the date is today's. Save it as a **préréglage** to pick it again next time.
  2. Set the place of the stamps once, on the back of the sheet: the same place for every document, kept with the préréglage.
  3. Drop the scans of the documents, several at a time (PDF or images). What changes from one document to the next is read on each: the amount to pay (written in words), the number of the avis or marché. Everything can be corrected; an empty field shows in yellow.
  4. Each document is printed 3 times unless you change it, then **Imprimer** sends one job: turn the stack over in the tray, in the order of the list, and the stamps print on the back. Each document is kept in the history.
- The values are read by the AI set up in the settings when there is a key, otherwise on the computer itself.
- The single sheet now starts at 3 copies.
- Scans from the copier saved as "compact" PDFs (a grey picture of the page with the text in a black-and-white layer) came out with no text: the text layer was not drawn. It is now, which also makes the archive's reading of these scans much better.

## What changed in 1.12.1

- Larger labels, 100 × 50 mm: the QR code is 33 mm, the number 27 pt, and no text is under 7.5 pt. The QR codes open the same pages as before.
- "Imprimer des étiquettes" asks for the printer, and each computer remembers the answer:
  - **Zebra, rouleau 100 × 50 mm** (ZD421 or ZT411): one label a page, in black only. The emblem is a line drawing that prints cleanly at 203 dpi, there is no colour bar, and the section shows by its number in a shield and its icon.
  - **Planche A4 de 10, 105 × 57 mm**, for a colour printer: the colours of the register and corner marks for cutting. A sheet already started can skip the places used.
- Print at 100 % (actual size), never "fit to page".

## What changed in 1.12.0

- The page behind the QR codes keeps up with the app at a fraction of the cost. Each line now goes with a fingerprint, and the page rewrites only the lines that changed: about one row per change, where it used to rewrite about 1,800. On the free plan (100,000 rows written a day), a day of scanning would have used up the allowance and the page would have stopped following the app until the next day. A computer still on an older version keeps working: the page then rewrites everything, as before. The page's new version is put online separately.
- The biens taken over from the paper register without their service are no longer counted as stock in the store. They show "Service à préciser" in the list, the detail, the dashboard and on the page behind the QR codes, with a filter of their own. "Préciser le service" gives them their service, or puts them in the store after all, with no bordereau. The annual count does it too when such a bien is scanned in an office, and undoing the scan undoes it.
- The store counts a bien's days from the day it came into the store, not from its purchase.
- Entrées: the deliveries received at the store and the bordereaux taken over from the paper register are two lists. The page titles give counts: bordereaux, lines and amount; pièces and the date of the last one; réformes by stage.
- The dashboard says whether the page behind the QR codes is up to date, with "Réessayer" when it is not.
- Biens: a long designation takes two lines (all of it on hover and in the detail), the filters show their whole choice, and "Reste à faire" says in words what is left (étiquette, registre) instead of two icons.
- Sign-in: on a short window, the archive folder line no longer covers the button.
- Archives: an empty "À classer" uses the whole page. The search palette shows where the words were found in a document's text, and the lists no longer repeat a title on the line under it.

## What changed in 1.11.7

- The list of biens can be filtered on "Sans bureau précisé": the biens handed to a service that has bureaux, without saying which one. With the Service filter, the list of one service; select them, then "Transférer" to put each in its bureau.
- On the Services page, the line "Sans bureau précisé" of a service opens that list.
- The dashboard's to-do list counts these biens.

## What changed in 1.11.6

- On the Services page, a service's card now also counts the biens held by the service with no bureau given, on a line "Sans bureau précisé", so that the bureaux always add up to the service's number.
- A bureau's name is no longer cut at 80 characters. The Bureau de la communication, de la transformation numérique et de l'accès à l'information (88 characters) appeared twice; the biens recorded under the cut name are put back under the full one when the inventory is opened.

## What changed in 1.11.5

- Importing the paper register's file (.json) now keeps, for each vehicle of the Matériel roulant, its registration plate, fiscal power, first registration date, chassis number and usage, in the vehicle's own fields and not only in its observations.
- A wrong first registration date in the file no longer stops the import: the date is left empty, to be filled in from the carte grise.

## What changed in 1.11.4

- The training mode ("Mode formation") is removed. A computer still in it goes back to the real register at start; the real register was never touched by it.
- The empty-register page is centred, with three ways in: record a delivery, list the biens already in the offices, or import the paper register's file (.json).

## What changed in 1.11.3

- The inventory home page is calmer: the four figures are set in type alone, without pictures; documents are named without the in and out icons; the latest movements take the full width, newest first; the to-do list sits at the foot of the page.
- The "Inventaire annuel" entry is removed from the side menu, with its reminder on the home page. The counting sheet and the PV de récolement can still be printed from Documents.

## What changed in 1.11.2

- The bon d'entrée is now called **Bordereau de réception** (بيان الاستلام) and the détail des sorties **Bordereau de remise** (بيان التسليم), on the documents and in the app. Numbers and QR codes are unchanged.
- Every inventory document (transfer, réintégration, repair, loss, réforme, PV, fiches, situation du patrimoine…) now has the same layout as the two bordereaux: the exercice line, an "Objet" box, the black title block with its number and date, and ruled tables.
- The "Nom, date et signature" boxes are gone. A document that needs it keeps one cachet box: the store keeper's on store documents, the inventory manager's on the others; working sheets (feuille de comptage, fiche du bien, carnet de bord, journal) have none. The model arrêté keeps the Président's signature.
- The "Vérifier en ligne" caption beside the QR code is removed; the QR code stays.

## What changed in 1.11.1

- **Inventory: the account menu opens again.** In 1.11.0, clicking your name at the bottom left did nothing. Locking, the password, the language and signing out are back.
- **Services is now the organigramme**, on one page: Présidence, Direction, then the three divisions with their services and bureaux, and the number of goods in each. Click a service for its goods, its room sheets or its count sheet.
- **Softer shapes.** Buttons, fields, lists, windows and pictograms have rounded corners, and fields have a light outline.

## What changed in 1.11.0

A redesign of every screen, on the model of the State's own digital services, and shorter ways to do the daily work. Documents, numbers, accounts and settings are untouched.

- **The commune's emblem, everywhere.** The whole app is now drawn from it. Every pictogram is new, with the emblem's dark outline and flat colours. Its shield makes the pattern of the green frame, its yellow and blue ribbon marks where you are. The sign-in screen carries the commune's name in Arabic, Tifinagh and French.
- **A pictogram for each kind of document.** Letter, decision, agreement, invoice, minutes… each has its own shape and colour in the lists, the filters and the document itself, so a page can be read at a glance. The papers of the inventory have theirs too.
- **The four sections** keep their colours and numbers; their shield now has the shape of the emblem's, on screen and on the printed labels and registers. Labels already printed stay valid.
- **A home page.** *Accueil* opens first: search, what is waiting for you (documents to file, documents shared with you, a default password, a missing backup), the last documents filed, and the register in figures with the next number.
- **One frame everywhere.** Kingdom, Ministry, Prefecture and Commune run along the top of every screen. The sidebar is shorter: the types and the years are now filters above the list, and "Récents" is replaced by the home page.
- **Filing a document.** The type is chosen in the same form as the title and the date, and the position in the pile is shown ("1 sur 4").
- **The document sheet.** Ouvrir, Aperçu and Partager are written out; the rare actions are in the "…" menu. The type can be corrected in place like the title. The archive number is changed in its own small window, which refuses a number already taken.
- **Search.** Documents that match equally well now come newest first.
- **Settings** show one section at a time.
- **Inventory.** Services are one table instead of a page of cards. The annual count shows its four figures on one line and the progress of each service. A new entry says what is missing in the form and puts the cursor there.
- **Messages.** An error is red and stays 8 seconds; every notice can be closed. A question is the title of its window, and what will happen is written under it.
- **Small windows and Arabic.** Every screen was gone through from 1040 × 640 to 1920 × 1080, in both directions of writing. On the Arabic sign-in screen the name no longer reads "MARGIS".
- **Keyboard and screen readers.** Everything is reachable with the keyboard, Escape closes one thing at a time, and all text has enough contrast.
- **Removed:** the moving register behind the sign-in emblem (the emblem still opens), the key names printed on buttons, the progress rings.

## What changed in 1.10.25

- Organigramme: the Présidence and the Direction des services now match the commune's chart. Added the Bureau de l'audit interne (مكتب الافتحاص الداخلي), the Bureau d'ordre, de l'accueil et de l'orientation (مكتب الضبط والاستقبال والإرشاد) and the Bureau du guichet unique des autorisations (مكتب الشباك الوحيد للإذن والترخيص). An archive already in use gets them when it opens; nothing is removed or moved.
- Inventaire → Paramètres → **Reprise du registre papier**: imports a register that was already filled by hand, from a reprise file. Each line keeps the number printed on its register page, its price, date and O.P, and then appears on the QR code pages. Nothing is imported if a number is already used.

## What changed in 1.10.24

- Matériel et engins roulants: the register now has the columns of the commune's vehicle page: Immatriculation, Marque et Type, Puissance fiscale, Date de mise en circulation, Usage et affectation, Paiement (O.P and date), Prix d'achat, Provenance, Observations. The N° d'inventaire with its QR code stays as the first column.
- The entry form and the vehicle record have three new fields for vehicles: Puissance fiscale, Date de mise en circulation, Usage et affectation. The plate number is always shown for vehicles instead of being under "more details".

## What changed in 1.10.23

- Document reading with OpenRouter is faster and no longer stops with "no free model guarantees that your documents are not kept". The zero-retention requirement is gone: any free provider can answer. Providers that do not train on the data are still asked first; a model that has none is asked again at once without that wish.
- When a model is slow, the next one is asked too after a few seconds and the first good answer wins; a busy model hands over at once instead of waiting.

## What changed in 1.10.22

- Print 2.0: no more grey border around the copies. The scanner is asked for an A4 sheet only, not the whole glass (most glasses are wider than A4), and any grey band left by the lid or the edge of the glass is trimmed from the page before printing.
- Print 2.0: when “both sides” is chosen on a scanner whose feeder takes one side only (such as the HP ScanJet Pro 2500), the app says so.

## What changed in 1.10.21

- New section **Print 2.0**: a copier made of two machines. Put the stack in the scanner (for example the HP); the whole feeder tray is scanned (on the glass: "Next page" until "Done"), then printed on the chosen printer (for example the Canon) in as many copies as asked. Copies come out as whole sets, one after the other.
- The pages can be checked, turned, put in order by dragging, or removed before printing; they can also be saved as a PDF.
- Options: feeder, glass or both sides; colour, grey or black-and-white text; 150/200/300 dpi; colour or black-and-white printing; one side or both sides. The scanner, the printer and the options are remembered.
- "Print as soon as everything is scanned": one press does it all, with 4 seconds to cancel.
- Open to the administrator, and to accounts given the "Print 2.0" function in the users sheet.

## What changed in 1.10.20

- Cachets: the number of copies is printed. The copies go to the printer as pages of one job (5 copies = 5 pages), since the Windows print dialog and many printer drivers ignored the copy count.

## What changed in 1.10.19

- « Rechercher une mise à jour » sees a new version the minute it is published: the app asks GitHub for the latest commit and reads the version from it, instead of an address GitHub keeps in its cache for up to 5 minutes.

- Cachets: in « Honoraires du Maitre … » and « Honoraire en faveur du Maitre … », the name is a box that starts with Ali Bellouch / Aboulhokouk Mahmoud and can be changed (in the list: [nom=…]).
- The N° of an avis starts empty. A group of two letters ends with / or a space (20/2025/SN/…), and the usual last group (CAM, or the one used last) shows faintly and is added when leaving the box.

## What changed in 1.10.18

- Cachets: the N° of the avis is typed as figures then letters (28 2025 SSP CAM); the slashes come by themselves and the blanks still to fill show faintly. The number and the year take only figures, the two groups after them only letters.
- « certifie que » is chosen from a list, like the chef: the six texts of the commune's Word file are already in it, and each one can be edited, added or deleted. Choosing a text also puts its chef and its ARTICLE.BUD.N° on the stamp. The N° box appears for texts that end with N° (INSERTION AVIS AO N°).
- Amounts in words are written with their hyphens (dix-neuf, quatre-vingt-dix-huit, vingt-cinq), and « Un million de dirhams ».
- The sheet panel (scan, ink, printer adjustment) is gone: with no stamp selected, the page takes the room.
- A model editor (administrator): each line of a stamp is either fixed (a title, a sentence, a label with a fixed value or blanks) or a box filled in each time (free text, figures only, a date, an amount written in words, a number like 28/2025/SSP/CAM, the chef from the list, a « certifie que » text from the list). The stamp is drawn live as it will print. « Nouveau modèle de cachet » opens it, and the pencil on a selected stamp edits its model, the commune's two included.
- ARTICLE.BUD.N° takes only figures.
- Copies start at 5.
- The parts of a « certifie que » text that change are boxes: [date], [année], [N°], [nombre], [texte]. The six texts of the Word file have them already (« du [date] au [date] », « AU TITRE DE L’ANNEE [année] », « exercice [année] », « AO N° [N°] »); the boxes show under the text, named Du, Au, Année, N°, and a year starts at the current one.
- Each model card has a pencil (edit) and, for the models you added, a bin (delete), for the administrator.

## What changed in 1.10.17

- Cachets: the panel shows only what changes: ARTICLE.BUD.N° (kept from one sheet to the next), the chef (chosen from the list, which can be edited, added to and emptied), the N° after « INSERTION AVIS AO », the date « Ait Melloul Le », and the amount in figures, written out in words on the stamp. Everything else on the stamp is fixed.
- The two stamps have the size and spacing of the commune's Word file: 80 mm and 89 mm wide, 12 pt text, the amount in large letters, the same space above and below.

## What changed in 1.10.16

- New **Cachets** screen (stamps such as "Service fait, 1ère partie" and "Arrêté par l'ordonnateur"), replacing the Word file: a white A4 page where each stamp is placed by a click (it goes to a free space) or dragged, and filled in a side panel, never inside the stamp.
  - Separate fields for the budget article, the certifying head (from a shared list that can be edited), the object and its reference number, and the date; optional lines can be switched off.
  - The amount is typed in figures and written out in words automatically, as on the commune's stamps.
  - Stamps never overlap: one dropped on another moves to the nearest free space.
  - A scanned invoice can sit behind the page as a guide (never printed on the paper); new stamps go to its blank areas.
  - Filling from a bon d'entrée, number of copies, PDF, a history of printed sheets, and a printer adjustment with a test page.
- The administrator gives Cachets to each account under Users and rights → Functions; only the administrator changes the stamp models.

## What changed in 1.10.15

- The window always opens inside the screen. On small screens (such as 1366×768) it opens maximised; on larger screens a saved size that no longer fits is brought back inside and centred. If it was closed maximised, it opens maximised.

## What changed in 1.10.14

- Bon d'entrée: the faint Ait Melloul emblem behind the page now shows whole, as on the détail de sortie. The empty table lines and the boxes no longer cover it.

## What changed in 1.10.13

- OpenRouter: the "Aucun modèle gratuit ne garantit…" error on the first analysis is gone. When the free image models have no private provider, the app now sends the text it read on this computer to the private text models straight away, which is what "Réessayer" did by hand.

## What changed in 1.10.12

- **The AI no longer stops at the first "no private provider" answer.** With OpenRouter, the free models' providers that keep nothing are sometimes unavailable for a few seconds. SIGRAM now waits a moment and asks again by itself (up to three passes) before saying that no model can guarantee privacy, so "Réessayer" is no longer needed. Documents are still never sent to a provider that keeps data.

## What changed in 1.10.11

- **Each computer keeps its own documents.** What an agent scans or adds stays in the archive on their own computer (Documents\SIGRAM on a computer that joined). The shared folder of the main computer now only holds the accounts, the inventory and the mailbox of shared documents. The main computer keeps its documents where they already were.
- **Sharing a document sends a copy to the person.** When a document is shared, a copy travels through the shared folder and arrives in the recipient's own archive the next time they are signed in, with its title, summary, text and note ("Karim vous a partagé le N° 0001"). The copy then leaves the shared folder.
- **The AI reads faster.** Gemini's long "thinking" is turned down for this simple job, the page images are lighter, and up to three files are read at the same time.
- **OpenRouter keeps nothing.** Every request now asks OpenRouter for providers with zero data retention that never collect data, the fastest of them first, with no long reasoning before the answer. The fast free models are tried first. If no free model can guarantee that, nothing is handed to a provider: the document is read on the computer and a clear message says why.
- **Quantities:** typing 100 no longer turns into 010, and a line can hold up to 100 000 pieces instead of 500 (up to 2 000 with one number and one label each). On the QR page, a large lot shows its pieces 200 at a time.
- **Bon d'entrée and Détail de sortie, redrawn for black-and-white printing:** ink and light greys only, a clear title block with the number, the amount in words in French and in Arabic, one signature box for the store keeper, and a line that says where the slip's QR code leads so it can be checked without a phone. Each still fits on one page.
- **Bon d'entrée:** the QR code now sits in the box with the slip's number and date, labelled "Vérifier en ligne".
- **Détail de sortie:** a slip for one exit now has its own QR code. It opens a public page that shows the service the biens went to, each bien and where it is today (never a holder's name or a price). A listing over a period has no QR code, since it is a report rather than a single act.
- **New accounts can add and scan documents** by default (the administrator can still turn it off per account).
- **Register pages printed from the app:** the page's QR code now opens a public page with the seven lines of that page, what each holds today and where it is, with links to each bien and to the previous and next page. The register's look is unchanged.
- **Lock screen:** one Enter now unlocks (the inventory desk could stack a second lock screen under the first). The lock screen has a cleaner card with the commune's band.
- **Sign-in screen:** a name remembered on this computer can be removed with its ×. The join screen fits the window without scrolling and has no "Annuler" button.

## What changed in 1.10.10

- **A new computer chooses the commune's archive first, before any login.** On first start SIGRAM no longer opens an empty archive with *admin / admin*: it asks for the shared folder of the main computer (for example `\\POSTE-PRINCIPAL\Archive`, or **Parcourir…**). Once joined, each agent signs in with the account the administrator created, and documents, accounts and inventory are the same on every computer.
- **The first passwords are only shown on the computer that created the archive**, never on the other computers.
- **A folder that is not a SIGRAM archive is refused** with a clear message, and an unreachable folder says to check that the main computer is on and its folder shared. "Créer une archive" stays available for the first computer, behind a confirmation.
- A computer that already made an empty archive by mistake shows the join screen again after this update.

## What changed in 1.10.9

- **OpenRouter no longer picks a music model.** The list of free models now keeps only models that write text (a music model, *google/lyria-4*, had been chosen and every analysis failed). A saved model that is not a text model is replaced by itself, and a model that refuses the job is skipped for the next one.
- **OpenRouter reads scans directly too**: free models that can see images read the pages, as Gemini does, so a scan is ready in seconds. When no free model can see images, the app reads the scan with its own OCR and the AI analyses that text.

## What changed in 1.10.8

- **Scans are read much faster and better.** With a Gemini key, the AI now reads the scanned pages themselves instead of the local OCR's guesses: a scan is ready in seconds rather than minutes, and Arabic and poor scans come out far better. The AI's transcription becomes the document's searchable text. The local OCR still runs when there is no key or the AI cannot answer, now on a cleaned image (grey, specks removed, contrast stretched).
- **No more "AI analysis failed" when a model is busy.** When the chosen Gemini model is overloaded, the app asks the next one, remembers the busy one for ten minutes, and if every model is busy it tries again by itself a little later.
- **The queue never stays "En attente".** A file left half-read by a restart is taken up again at once, each page has a time limit, and the queue checks itself every 20 seconds.
- **"Date de réception" instead of "Date du document"**, filled with the day the file was scanned (from the scanner's file), or the day it was added.
- **Users and permissions** opens again (a white sheet covered the window).
- **French by default**: a copy left in English switches back to French once; English is still in the language menu.
- **The desktop and Start menu shortcuts are renamed SIGRAM** by the app itself, also on computers updated from inside the app.

## What changed in 1.10.7

- **New name: SIGRAM**, Système intégré de gestion des ressources, des archives et du matériel. Window title, sign-in screen, sidebars, installer and shortcuts now say SIGRAM. Documents, accounts, settings and the program folder are unchanged.
- **One QR code per piece.** A lot of several pieces (for example 6 chairs) now prints one label per piece, *Pièce 01 / 06*, each with its own QR code. Scanning it opens that piece's page: what it is, where it is now, and every transfer it went through, with a button back to all the pieces of the lot.
- **The register QR code opens the lot page.** It lists every piece of the lot as a tile showing where it is now, marks the pieces that were transferred, and filters them by place. Each tile opens the piece's page.
- **Choosing pieces when assigning part of a lot**: type which piece numbers go where (e.g. *2-4, 7*). Leave it empty and the first pieces are taken. Lots already split before this version get piece numbers automatically: the lines taken out of a lot hold its first pieces.
- **The public QR page** now has the official letterhead (Royaume du Maroc, Ministère de l'Intérieur, Préfecture, Commune), like the printed vouchers.
- **Richer official look**: the commune's green sidebar in the archive and the inventory, the section shields and colour bars back on the cards, icons on the headline figures, and table headers on a green band.
- **The animated commune emblem is back on the sign-in screen**: it opens on start, light sweeps across it now and then, and it follows the pointer slightly.

## What changed in 1.10.6

- **A calmer, more official look across the app.** The font is now Public Sans (Noto Sans Arabic for Arabic), with the same figures in every column. The colours are quieter, with the commune green kept for the main actions and the current page. The sign-in screen has a green panel with the emblem. The window buttons work like ordinary Windows buttons. Keyboard-shortcut chips and the second-language titles are gone.
- **Simpler inventory.** *Imprimés* is now a tab inside *Documents* (Pièces établies · Imprimés et états). The document types are picked from one list, not a row of chips. The four-step strip on *Entrées* and the yearly-acquisitions card on the dashboard are gone.
- **The year is on the labels.** Each label shows the year the item entered the register, in a small black box next to the number. Item numbers do not change.
- **Numbers that contain a year start again on 1 January.** When the last archive number is, for example, 2026/214, the first one suggested in 2027 is 2027/001. Slip numbers (BR-2027-0001, 202700001) already did this.
- **The QR page works like a register.**
  - A label QR code opens the item's record. It shows where the item is now and its condition first, then its identity, the delivery it came from, the lot it was taken from (or the pieces taken from it), and a dated history: entry, assignment, move, repair, check.
  - The bon d'entrée carries a second QR code that opens the delivery's page. It lists what was received, where each item is now (click a place to filter), and what happened to them since.
  - The pages still never show names, prices, suppliers or notes.
- **Fixes.**
  - *Feuilles de comptage pré-remplies* works again: it makes one sheet per service. If no item has been assigned yet, it says so.
  - In Arabic, the window buttons no longer sit on top of the sidebar title, and they show in white over the green sign-in panel.
  - *Entrées* no longer shows "OP OP 1402".

## What changed in 1.10.5

- **The QR page is always up to date.**
  - The app updates the page a second or two after each operation (instead of 15 seconds later).
  - A computer that has the page key also sends changes made on another computer, and catches up when it starts.
  - If the page can't be reached, the app says so and retries on its own every 30 seconds.
  - Phones no longer keep an old copy, and an open page refreshes by itself when the inventory changes.
- **New look for the QR page**, laid out like an official document: Royaume du Maroc / Ministère de l'Intérieur / Préfecture / Commune letterhead in French and Arabic with the emblem, an identification sheet with the inventory number, status, Division, Service and Bureau.
- **PVs switched off for now.** No PV button, card or file any more (reception, reform, annual count). A reform is recorded with *Enregistrer la réforme*.
- **Plain sign-in.** The round "iris" opening is replaced by a short fade.
- **Updates from the inventory account.** *Paramètres* now has the *Mises à jour* section, and a *Mettre à jour* button appears in the sidebar when a new version is out.

## What changed in 1.10.4

- The label and register QR codes now carry the commune's page address by default (`https://inventaire.aitmelloul.workers.dev/i/<number>`), like the pre-printed register and label sheets. A phone camera opens the item's page; the app's own scanner reads them as before.
  - The choice stays in *Paramètres → Page publique des étiquettes*.

## What changed in 1.10.3

- **Bon d'entrée**, laid out like the commune's own slip. It has:
  - the supplier with its code, and the delivery details (purchase order, delivery note, invoice, payment order, budget line);
  - the columns Code, Désignation, Quantité, PB (TTC), R%, NET (TTC) and Montant TTC;
  - Total HT / TVA / TTC and the amount in words ("Arrêté le présent bon à la somme de …").
  The quantities are always those delivered, even after a lot has been split.
- **Détail des sorties** replaces the assignment slip. Every exit from the store is one line, with the columns Date, N° sortie, Code, Service bénéficiaire (with its division, bureau and holder), Code art., Désignation, Qté, U, État art., Tarif and Montant TTC, then the total and the amount in words.
  - One lot sent to several services or divisions prints as one sheet.
  - In *Imprimés* you can print it for a period, for one article or for all of them.
- Every slip has a number (year + sequence, e.g. 202500001) and the Exercice (EXE2025). Identical pieces appear as one line, with their range of inventory numbers. Suppliers and services get a code automatically that never changes.
- **Black and white printing.** The coloured bands are gone from all documents (a thin black rule replaces them). The emblem is larger and shows the crest only, without the Tifinagh text underneath.
- **The label QR codes now open the commune's own page**, https://inventaire.aitmelloul.workers.dev (a Cloudflare Worker with a D1 database). Scanning a label with any phone shows the item's designation, section, condition, service, division and bureau. It never shows the holder's name, the price or the documents.
  - Each item has its own address, e.g. `…/i/CAM-INF-0001-4`; a wrong check digit is refused.
  - The app sends the whole public inventory after each operation (*Paramètres → Page publique des étiquettes*). It needs the synchronisation key once on each computer that publishes.
  - The old GitHub page forwards to the new one, so labels printed earlier keep working.
- **New settings:** an optional discount (R%) per line under *Plus de détails*, and the TVA rate (20 % by default) in *Paramètres*.

## What changed in 1.10.2

- **The Division list works on existing archives.** The organisation chart is now applied by itself when the archive opens, with no button to press: the three divisions come first, then the Direction and the Présidence. Services that hold items keep them.
- **One lot, several places.** When you assign a lot (for example 10 PCs), you can add as many destinations as you need, each with its number of pieces, division, service, bureau and holder: 3 here, 3 there, and the rest stays in the warehouse. Each destination gets its own number, its own label and its own assignment slip to sign. A counter shows how many pieces are placed and how many are left, and turns red if there are too many.

## What changed in 1.10.1

- The window buttons (minimise, maximise, close) now respond to clicks on every screen, the inventory included. Before, the inventory's header took their corner for the title bar. They also always show their symbols: −, □ and ×.
- **Places follow the commune's organisation chart.** When you assign an item, choose the *Division*, then the *Service*, then the *Bureau* from lists (Direction des Services Communaux → 3 divisions → their services → their bureaux, in French and Arabic). *Autre lieu…* is still there for a meeting room or a depot.
- Existing archives keep their data: *Services* shows an **Appliquer l'organigramme** button. It puts each service under its division, adds the missing services and bureaux, and keeps any old service that still holds items.
- **Tout remettre à zéro** (Paramètres, for testing): erases the items, documents, holders and annual inventories after you type EFFACER. Settings stay, and a full copy is kept in the `.archive` folder. In training mode it only resets the training copy. The document archive is not touched.

## What changed in 1.10.0

- **Simpler inventory desk.** Seven menu entries instead of ten. *Biens* now holds the whole register with three tabs (all items, warehouse, disposals). The home page shows what to do and the latest movements first. When items are selected, the two most likely actions are shown, and the rest are under *Plus*.
- **One number per batch.** A delivery of 20 identical PCs now gets one inventory number and one QR label by default (NBR = 20). You can tick "one label per piece" on a line, split a batch later (*Diviser le lot*), or assign only part of it: the pieces that leave get their own number.
- **Shorter delivery form.** Delivery note, invoice, payment order, budget line and committee fold away under *Pièces justificatives*. Category, condition and serial numbers are under *Plus de détails*.
- **Public QR page (optional).** When switched on in the inventory settings, the QR code on new labels opens a public page with the item's description, section, condition and the service where it is. The page never shows holder names, prices or documents. The page is in `inventaire/`; the app publishes `inventaire/data.json` with a GitHub token saved encrypted on the PC.
- **PDFs.** Page footers sit in the bottom margin with page numbers, and no longer run into tables that continue on the next page. The reception report has a single conformity statement for the whole delivery instead of a "Conforme oui/non" box on each line, and a quantity column.
- **Smaller window buttons** (minimise, maximise, close) in round, Mac-style dots on Windows.

## What changed in 1.9.1

- Windows that open over the screen (forms, the item panel) no longer slide under the window buttons at the top right, so their close button can always be clicked, also on small screens and in Arabic.

## What changed in 1.9.0

- **Inventaire des biens meubles: a separate desk.** Sign in with `inventory` / `inventory` (change the password afterwards) and Archive opens a dashboard of its own for the commune's movable property instead of the documents. The administrator can also open it from the account menu → *Inventaire des biens meubles*.
- **Nothing is written before it reaches the warehouse.** *Nouvelle entrée en magasin* records a delivery (supplier, BL, invoice, O.P, purchase order) and gives each item its number in the register's own format, `CAM-MMB-0001-6`, with the check digit printed on the labels. Grouped items (12 chairs) can share one number with NBR = 12. Existing furniture already in the offices is registered once with *Reprise de l'existant*, with its location.
- **Then every movement is a numbered, printable slip:** assignment to a service, office and holder, transfer, return to the warehouse, repair out and back, loss or theft, found again, reform proposal, reform minutes (commission), final disposal (sale, destruction, donation), and cancellation of a line entered by mistake (the number is never reused).
- **The paper register and the labels.** For each item the app says on which sheet, page and line of the printed A3 register it goes, and keeps track of what is still to copy and which labels are still to stick. It prints more register pages and more label sheets (from 0211 on) in exactly the same design, and can skip the labels already used on a sheet.
- **Annual count (récolement).** Start the count, choose the office you are in, and scan each label with a USB barcode reader, the computer's camera, or by typing the number. The app shows what is still unseen, what was found in another office, and unknown labels; at the end it updates the locations and prints the minutes.
- **Statistics:** items in service, purchase and net value (straight-line depreciation per section), what is waiting in the warehouse, condition of the equipment, acquisitions by year, items per service, and a to-do list (labels, register lines, long repairs, worn-out items, warranties ending, count not done this year).
- **Every form and template**, in French and Arabic, filled or blank: receipt slip and minutes, assignment, transfer, return, repair, loss, reform, disposal, item and vehicle cards, vehicle logbook, office inventory sheet, holder sheet and clearance on departure, count sheets, count minutes, committee orders, patrimony statement at 31/12, journal of movements, procedure guide, and Excel exports.
- **Training mode:** a separate copy full of fictional examples to learn on; the real register is never touched.
- The inventory is saved inside the archive, backed up every day with it, and shared between computers like the documents.

## What changed in 1.8.0

- **Small updates.** Updating from inside the app now downloads only the files that changed since your version, each one checked against its SHA-256 fingerprint, and Archive restarts on the new version. A typical update is a few hundred KB.
- **Safe updates.** The new version is assembled next to the installed one. If it ever failed to start, Archive goes back to the installed version on its own.

Computers on 1.7.0 receive 1.8.0 through the *Mettre à jour* button as a full download, one last time; from 1.8.0 on, updates are small.

## What changed in 1.7.0

- **Updates from inside the app.** Archive checks for a new version twice a day and shows *Archive x.y.z est disponible*. One click downloads it, checks its SHA-256 fingerprint, installs it silently and reopens Archive. Because the app downloads the file itself, the blue SmartScreen warning does not come up for updates.
- **Install with one PowerShell command** (see *Install*), which also avoids the warning on the first installation.

## What changed in 1.6.0

- **Corbeille (trash).** Removing a document now shows *Annuler* for a few seconds; whoever removed it can still undo it for 15 minutes. The administrator sees every removed document (account menu → *Corbeille*): who removed it and when, *Rétablir* to put it back (under a new number if its number was given out since), or *Supprimer définitivement*.
- **Daily backups.** Settings → *Sauvegardes* (administrator): choose a folder on another drive, a USB stick or a network folder. Every day the first computer that opens the archive copies the register, the accounts and any new document files there, keeping the last 7, 30 or 90 days. *Sauvegarder maintenant* runs one at once; a *LISEZMOI.txt* in the folder explains how to restore. The administrator is warned at sign-in when backups are off, failing or late.
- **A new sign-in screen animation.** The register draws itself in, the emblem opens, a scanner beam reads the lines, and signing in opens the archive from the button.
- **French by default, everywhere:** the installer, the Windows dialogs, date fields (dd/mm/yyyy), sizes (Ko, Mo), the CSV export (French headings, `;` separator for Excel) and every error message, including the AI's.

## What changed in 1.5.0

- **Accounts.** Everyone signs in. The first account is `admin`, password `admin`: change it from the account menu (bottom left) → *Changer mon mot de passe*.
- **Permissions, set by the administrator** (account menu → *Utilisateurs et droits*): which documents a person sees (all, some types, or only their own and those shared with them), which fields they can edit (number, title, subject, date, notes), and whether they can add/scan/file, share, export or remove. New accounts start as read-only with notes editable.
- **Sharing.** Share a document with colleagues, with a message. It arrives in their *Partagés avec moi* view, with a notification.
- **History.** Each document shows who added it, who changed it, and what it said before, with a *Rétablir* (restore) button.
- **Lock.** Ctrl L locks the screen; it also locks itself after 15 minutes without activity (adjustable in Settings).
- **Several computers.** Put the archive in a shared network folder and open that folder on each computer: accounts and documents are shared, and changes appear on the others within seconds.
- A new sign-in screen, and stars ("Suivis") are now personal to each account.

## What changed in 1.4.0

- The "Suggested by Gemini" line and the AI badges are gone.
- Edit a filed document right in the side panel: click the title, subject, date or notes, type, and it saves by itself ("Enregistré" appears). Enter or Escape finishes.
- Without AI, the subject is now taken from the opening sentences of the letter, so it no longer just repeats the title.
- The Delete key discards the document you are looking at in "À classer".
- At most three notifications stay on screen at once.

## What changed in 1.3.0

- **Fixed:** Écarter (discard), Retirer (remove) and Réanalyser did nothing. Their confirmation always answered "no".
- **A simpler side panel:** only the title, the subject, the document date and your notes, under the archive number. The subject is the AI's summary of the document; without AI, it is the document's own "Objet :" line. Empty fields offer a link to fill them in.
- **The date has a calendar picker.**
- **Fixed:** discarding a document while it is still being read no longer causes an error.

## What changed in 1.2.0

- **Choose your scanner.** The Numériser button opens a scanner picker the first time. It lists every scanner Windows knows about, finds network scanners nearby (eSCL/AirScan, which most recent multifunction printers speak, with no driver needed), and lets you add a network scanner by its IP address. The choice is remembered. Change it later in Réglages → Scanner, or with Ctrl K → "Choisir le scanner".
- **Scan settings.** Choose the glass, the document feeder or both sides; colour, grey or black and white; and 200, 300 or 600 dpi. Several pages from the feeder become one PDF. On Windows you can also open the scanner's own window, with the maker's settings and preview.
- **Clear messages.** Paper jam, empty feeder, scanner busy or offline, and so on, instead of "scanner not found".

## What changed in 1.1.0

- New installer in the archive's own colours. It installs per user, with no administrator rights and no folder to choose, and it updates an existing installation in place.
- The opening film plays in a small window of its own while the archive loads.
- The AI (Gemini or OpenRouter) now reads only the text from OCR or from the PDF. It never receives the file itself. A document with no readable text gets a clear message instead of an error.

## Files

The installer is stored in two parts (`Archive-Setup.part0` and `.part1`) because GitHub limits single files to 100 MB. `VERSION` and `SHA256` describe the joined file. `inventaire/` is the public page behind the inventory QR codes (GitHub Pages).

`updates/` holds the app itself, one compressed file per source file. `node tools/app.mjs unpack <folder>` turns it into a normal folder to work in, `pack` turns the folder back into a release, and `check` verifies the one that is here. `DESIGN.md` gives the rules for the screens, `CLAUDE.md` the way of working.

### The telephone of the count (`comptage/`)

`comptage/` is the page the telephones and hand-held readers use to count, plain files served by GitHub Pages from `main`. It
takes its fonts, icons and QR reader from `terrain/lib/`. After changing a file there, raise `V` in `comptage/sw.js`.
`src/main/count-phone.js` makes the parcels (same encryption and same letterbox as the streetlights; the ids start with `c0`),
`src/main/campaign.js` holds the campaigns and the only place where a closing changes the register,
`src/main/inv-rights.js` says which right each operation needs.

### The Android application (`android/`)

The screens of `terrain/` in an installed application: plain Java, no library, built with `android/build.sh` into
`terrain/sigram-terrain.apk`. It reads the page, so it follows `terrain/` by itself; the copy inside serves when the page
cannot be reached. Only a change in `android/` needs a new APK: raise `versionCode`, and sign it with the owner's key, which is
not in the repository. Signed with another key, the telephones refuse the update.

### The telephone (`terrain/`)

`terrain/` is the phone app, plain files served by GitHub Pages from `main`; `terrain/image/` is the satellite image, used by
the phones and by SIGRAM itself. After changing a file there, raise `V` in `terrain/sw.js`, or phones keep the old one.
The commune's map never goes through GitHub: SIGRAM sends it encrypted, with a key only that phone has.
`src/main/field-letterbox.js` is the Cloudflare Worker that passes the parcels on (`sigram-terrain`, one KV store). Its address
and password travel encrypted in `src/main/field-box.sealed`, made by `tools/seal-box.mjs`: only an archive that holds the plan
can open it. Another commune sets up its own with *Téléphones*, *Installer*, or uses encrypted files.

Satellite image: © 2022, 2023 Maxar Technologies (now Vantor), from its Open Data Program,
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/); colours matched, joined and moved to fit the online images.
Not for commercial use.
