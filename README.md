# Archive — Commune Ait Melloul

Desktop digital archive for Windows. Current version: **1.8.0** (see `VERSION`).

## Install

**Recommended: one command, no blue Windows warning.** Open PowerShell (Windows key, type *PowerShell*, Enter) and paste:

```
irm https://raw.githubusercontent.com/spaysi69/archive-app/main/install.ps1 | iex
```

It downloads the latest installer, checks its SHA-256 fingerprint against the one published here, and opens it. The same command also updates an existing installation.

Or take the installer from the **Releases** page (on the right): download `Archive-Setup-1.8.0.exe` and double-click it. Because the app is not code-signed yet, Windows may show *"Windows protected your PC"*: click **More info**, then **Run anyway**.

Without a release: click the green **Code** button, **Download ZIP**, unzip it, and double-click **Install.bat**. It joins the two installer parts and starts the installer.

## Update

From version 1.7.0 on, Archive updates itself: when a new version is published it says so, and **Mettre à jour** (account menu, or Settings → *Mises à jour*) downloads it, verifies it and restarts Archive, with no Windows warning. Documents, accounts and settings are kept.

From 1.8.0 on, an update downloads **only the files that changed** (usually a few hundred KB instead of the whole 118 MB installer). The list of files and their fingerprints is in `updates/manifest.json`, and each file is kept once, compressed, in `updates/files/`. The whole installer is only fetched again when the engine underneath (Electron) changes.

By hand: download the new `Archive-Setup-x.y.z.exe` and open it. It finds the copy that is already installed, shows the installed version next to the new one, and updates it in place. Your documents, the register, the API keys and the settings are kept. Archive is closed during the update if it is open.

For a quiet update with no windows, run `Archive-Setup-x.y.z.exe /S`. Archive starts again by itself when it is done.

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

The installer is stored in two parts (`Archive-Setup.part0` and `.part1`) because GitHub limits single files to 100 MB. `VERSION` and `SHA256` describe the joined file.
