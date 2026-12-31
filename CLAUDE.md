# Working on SIGRAM

Windows desktop app (Electron, plain JavaScript modules, no build step) for the archives and the equipment of a commune. The people who use it work in French and Arabic.

## `main` is live

Installed copies read the latest commit of `main` and offer it as an update. **Pushing to `main` is publishing to the commune's computers.** Work on a branch; merge only when the owner says so.

## The source is packed

There is no `src/` folder in this repository: the app is in `updates/`, each file once under its SHA-256.

```bash
node tools/app.mjs unpack /tmp/sigram      # the source, in a normal folder outside the repository
node tools/app.mjs pack /tmp/sigram        # back into a release, after raising "version" in its package.json
node tools/app.mjs check                   # is the release complete and consistent?
python3 tools/installer.py                 # puts this version inside the installer, for new computers (some minutes)
```

Before packing, add a `## What changed in x.y.z` section to `README.md`, in words the staff would understand. `check` asks for it.

Never change `src/boot.js`: installed copies refuse an update whose `boot.js` is not theirs. The same goes for the Electron version (45.7.0). Both need a new installer.

## The code

| Folder | What |
|---|---|
| `src/main/` | files, accounts, permissions, scanner, printing, backups, updates. Every permission is enforced here; the screens only hide what is not allowed. |
| `src/renderer/app.js` | home, register, document, filing, settings |
| `src/renderer/inv/` | the inventory of movable property. French and Arabic only, on purpose. |
| `src/renderer/lights/`, `src/main/lights.js`, `lights-order.js` (its printed papers) | Streetlights (*Éclairage public*): Leaflet on Esri's satellite images. The commune's plan is never kept readable in this public repository: it travels encrypted (`lights-plan.sealed`, made by `tools/seal-plan.mjs`), and only an archive that already holds a plan can open it. Raise its `rev` to send a new one. The plan also carries the audit of the cabinets (`posts[].u`), the electricity contracts and the avenues; their screens are in `power.js`. |
| `src/main/field.js`, `field-letterbox.js` | the telephones used in the street: encrypted parcels, and the Cloudflare Worker `sigram-terrain` (KV) that passes them on. Its address and password: `field-box.sealed`, made by `tools/seal-box.mjs`. `ARCHIVE_NO_BOX=1` in tests |
| `terrain/` (in the repository itself, not packed) | the phone app, served by GitHub Pages from `main`. Raise `V` in `sw.js` when a file changes. `image/`: the satellite image, listed with its hashes in `src/main/lights-image.json` |
| `android/` (not packed) | the Android application around `terrain/`; `build.sh` makes `terrain/sigram-terrain.apk`, signed with the owner's key (never in the repository) |
| `comptage/` (in the repository itself, not packed) | the page of the telephones that count the biens, served by GitHub Pages from `main`; uses `terrain/lib/`. Raise `V` in its `sw.js` when a file changes. Main side: `src/main/count-phone.js`, `campaign.js`, `inv-rights.js` |
| `src/renderer/stamp/`, `copy/` | Cachets, Print 2.0 (keep that name) |
| `src/renderer/ui.js` | notices, dialogs, menus, questions: use these, do not write others |

Everything shown on screen goes through `esc()`. The content security policy allows no inline script.

## Running it without a real archive

Electron 45.7.0, and these variables:

- `ARCHIVE_TEST_ROOT=<folder>`: an archive folder of its own. On first start it makes the accounts admin/admin and inventory/inventory.
- The real accounts are on the commune's Cloudflare service (`src/main/cloud-accounts.js`). Only a test folder has accounts of its own.
- The inventory and the streetlights go through the data service (`src/main/shared-data.js`): every change must pass by `mutate`, and its function may run again when another computer wrote first. With `ARCHIVE_TEST_ACCOUNTS`, always set `ARCHIVE_TEST_DATA` too, or a test would write in the real data.
- `ARCHIVE_NO_SPLASH=1`, `ARCHIVE_NO_UPDATE=1`
- `XDG_CONFIG_HOME=<folder>`: settings of its own, in `Archive/settings.json`. For English put `"lang":"en","frDefault":true`, otherwise the first start goes back to French.
- `ARCHIVE_UPDATE_URL=<address>`: take updates from another server.

Use invented names and documents only: this repository is public.

## Changing a screen

Read `DESIGN.md` first: the tokens, what is not allowed, and the checks to do before calling a screen finished.
