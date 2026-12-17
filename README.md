# Password Locker

**English** | [简体中文](README.zh-CN.md)

![GitHub release](https://img.shields.io/github/v/release/gradyyoung/Obsidian-Password-Locker) ![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)

Lock folders in Obsidian behind a password: while locked, protected files require your password to open and do not appear in search results, the quick switcher or `[[` link suggestions. Unlock once and everything is available again.

![Locked vault with a lock screen, a locked folder and a lock badge on the tab](docs/screenshots/locked-vault.png)

> **Privacy boundary (important)**
> This is a **UI-level lock only**. It does **not** encrypt your notes. Files stay in plain text on disk and can still be read by anyone with access to the vault folder, another editor, a sync tool, or by disabling the plugin. It protects against someone casually picking up your Obsidian, not against disk-level access. For real encryption at rest, use full-disk encryption (FileVault, BitLocker, LUKS) or an encrypted-vault tool.

## Features

**One global lock state.** Folders, notes, tabs and search all follow the same state. Lock the vault and every protection is active; unlock it and everything is available again. There is no separate per-feature toggle.

- **Folder locking** — Locked folders stay visible in the file explorer with a lock badge, are forced collapsed, and require the password to access their files and subfolders. Clicking a locked folder or note opens the unlock dialog first. Nested folders are covered by their parent.
- **Tab and popout lock screen** — Any open protected note shows a lock screen card ("This note is locked / Unlock the password lock to view this note. / Unlock") while the vault is locked. A small lock icon also appears right after the tab title. The original tab stays mounted underneath, so unlocking restores your content and cursor without losing edits.
- **Folder context menu** — Right-click any unlocked folder in the file explorer and choose **Lock folder** to protect it immediately. You do not need to unlock the settings page first; if no password has been set yet, the plugin tells you and opens settings.
- **Global search** — A lock icon right after the vault search box mirrors the global lock state. When locked, it shows a closed lock and protected notes are excluded from search results (including after reopening the search panel or running the search again). When unlocked, it shows an open lock and every note can be found. Clicking the icon opens the unlock dialog while locked, or locks the vault immediately while unlocked.
- **Quick switcher and `[[` suggestions** — While locked, protected notes (and their aliases/bookmarks) are absent from the quick switcher and editor link suggestions; they return once unlocked.
- **Settings page** — Go to **Settings → Password Locker** to manage the password, hint, locked folders, idle auto-lock time and interface language. The lock is enabled as soon as a password is set (no folder required). The status card only displays the current state — Locked, Unlocked or Inactive — and has no action buttons. Password fields are labelled **Set password** before a password exists and **Change password** afterwards; changing it requires the current password and a new password (required, at least 3 characters, placeholder "Enter a new password"), and saving also updates the hint. Locked folders are added through a searchable input with suggestions (type to filter, arrow keys and Enter supported).
- **Independent settings lock** — After a password is set, opening the settings page shows a **Settings are locked** card first. Password, hint, locked folders, auto-lock and language can only be edited after entering the password on that page. This unlock is independent of the note lock: unlocking the vault does not unlock settings, and locking the vault does not relock unlocked settings. Leaving the settings page, reloading, or receiving externally synced settings relocks it. **Important** and the forgot-password card use the same card style at the bottom of the page.
- **Forgot password** — There is no in-app reset button. A matching card under **Important** at the bottom of settings explains that, because files are not encrypted, deleting `<vault>/.obsidian/plugins/password-locker/data.json` and reloading Obsidian removes the password, hint and locked-folder list (your notes are untouched).
- **Idle auto-lock** — Choose 1, 5, 15, 30 or 60 minutes, or turn it off. The timer resets on any click, touch, scroll or key press, and is also checked when the window loses focus or the screen is locked.
- **Ten languages** — English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch, Français, Español, Português (Brasil), Русский. Defaults to Obsidian's language.
- **Desktop and mobile** — Built with plain DOM/CSS and theme variables; responsive narrow-screen layout and touch support.

## Screenshots

### Unlock dialog

![Unlock dialog with password field and hint](docs/screenshots/unlock-modal.png)

### Search filtering

The lock button mirrors the single global state. While locked, protected notes do not appear in results; after unlocking, they do.

| Locked — protected notes excluded | Unlocked — every note searchable |
| --- | --- |
| ![Search while locked with closed lock icon](docs/screenshots/search-locked.png) | ![Search while unlocked with open lock icon and protected result](docs/screenshots/search-unlocked.png) |

### Settings

The settings page has its own unlock, independent from the vault lock.

| Settings locked | Settings unlocked |
| --- | --- |
| ![Settings page showing the settings lock card, Important notice and forgot-password card](docs/screenshots/settings-locked.png) | ![Unlocked settings page with status card, password section, locked folders, auto-lock, language and notices](docs/screenshots/settings-unlocked.png) |

### Unlocked vault

![Unlocked vault showing protected folders, open badge and readable note](docs/screenshots/unlocked-vault.png)

## Installation

Requires Obsidian **1.13.0** or later.

### From GitHub Releases

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/gradyyoung/Obsidian-Password-Locker/releases/latest).
2. Copy them into `<vault>/.obsidian/plugins/password-locker/`.
3. Enable **Password Locker** under **Settings → Community plugins**, or add `"password-locker"` to `<vault>/.obsidian/community-plugins.json`.
4. Reload Obsidian.

### From source

```bash
npm install
npm run build
```

Copy `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/password-locker/` and enable the plugin.

## Usage

1. Open **Settings → Password Locker**, set a password (at least 3 characters) and an optional hint. The lock is enabled as soon as the password is set.
2. Under **Locked folders**, type in the search box to filter folders, select or press Enter, then click **Lock folder**. Managing folders only requires the settings page to be unlocked — the vault itself does not need to be unlocked. If the vault is currently unlocked, click the lock icon to lock it now (or wait for auto-lock) before protected files require the password.
3. Lock the vault with the ribbon lock icon, the **Lock locked folders now** command, or let idle auto-lock do it.
4. Unlock by clicking the ribbon icon, a locked folder or note, the lock-screen button, or the closed-lock icon next to the search box, then enter the password.
5. Unlocking restores everything at once: folders expand, notes become readable, search and the quick switcher include all notes again. Locking again (ribbon, open-lock search icon, command or idle timeout) locks everything at once.
6. You can also right-click any unlocked folder in the file explorer and choose **Lock folder**. If no password has been set yet, the plugin prompts you and opens settings.

### Commands

| Command | Description |
| --- | --- |
| Lock locked folders now | Lock the vault immediately |
| Unlock Password Locker | Unlock the vault |
| Open Password Locker settings | Open the plugin settings page |

## Where data is stored

Plugin configuration lives in `<vault>/.obsidian/plugins/password-locker/data.json`:

- `password` — PBKDF2-HMAC-SHA256 (210,000 iterations, 16-byte random salt, 32-byte derived key); the plain-text password is never stored;
- `passwordHint` — plain-text hint (do not put the password itself in it);
- `lockedFolders` — normalized paths of protected folders;
- `autoLockMinutes`, `language`.

The unlocked state is kept in memory only and is never written to disk. Obsidian starts locked after a reload.

## Known limitations

- Relies on Obsidian internals (file explorer `fileItems`, search `addResult`, quick switcher `getSuggestions`, etc.). Feature detection and graceful fallbacks are in place, but a major Obsidian update may require adjustments.
- The lock is a UI-level mechanism: other programs, the command line or sync tools can still read the files.
- Graph, backlinks and outline panels are not filtered.

## Development

```bash
npm install
npm run dev        # esbuild watch
npm run typecheck  # tsc --noEmit
npm run lint       # eslint with eslint-plugin-obsidianmd
npm test           # vitest (core logic, crypto, settings normalization, i18n completeness)
npm run build      # typecheck + production build
npm run check      # typecheck + tests + lint + build
```

Project structure:

```
src/
  main.ts             plugin entry point and state machine
  core.ts             path normalization, folder matching, lock/search checks
  crypto.ts           PBKDF2 derivation and verification (WebCrypto + pure-JS fallback)
  settings.ts         settings shape and normalization
  i18n/               ten language dictionaries and locale resolution
  ui/                 unlock/confirm modals and settings tab
  integrations/       file explorer, tab lock screen, search button, quick switcher and link suggestions
tests/                vitest unit tests
.github/workflows/    CI and release automation
styles.css            all styles (theme variables based)
docs/screenshots/     README screenshots
```

## License

[MIT](LICENSE) © [GradyYoung](https://github.com/gradyyoung)
