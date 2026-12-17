# Changelog

All notable changes to this project are documented in this file.

## 1.0.4 - 2026-12-17

### Fixed

- Closing the settings page now re-locks it immediately. The tab's cached setting definitions are rebuilt in `hide()`, so reopening Settings always shows the unlock prompt again instead of the unlocked sections.

## 1.0.3 - 2026-12-17

### Fixed

- Removed `!important` declarations from `styles.css` to clear the CSS lint warnings, raising selector specificity where needed.

## 1.0.2 - 2026-12-17

### Fixed

- Fixed the Obsidian plugin review findings: raised `minAppVersion` to 1.13.0 to match `getLanguage()`, migrated the settings page to the declarative `getSettingDefinitions()` API with `update()` refreshes, removed `globalThis` usage, replaced `document.createElement` with Obsidian's `createEl`/`createDiv`/`createSpan` helpers, removed unnecessary type assertions, and replaced the hardcoded `.obsidian` path with `Vault.configDir`.
- Added the official `eslint-plugin-obsidianmd` configuration and `npm run lint`, now part of `npm run check` and CI.

## 1.0.1 - 2026-12-17

### Changed

- Renamed the plugin ID from `obsidian-password-locker` to `password-locker` and the display name to **Password Locker** to comply with the Obsidian community plugin manifest guidelines.
- Updated the manifest description, settings data path references and documentation for the new plugin ID.

## 1.0.0 - 2026-12-17

Initial release.

### Added

- Password-protected folder locking with a single global lock state shared by folders, tabs, search and quick access.
- Lock screen overlay and lock icon on protected tabs; the original tab stays mounted underneath, so unlocking restores content and cursor position.
- Search-box lock toggle that mirrors the global state; protected notes are excluded from search results, the quick switcher and `[[` link suggestions while locked.
- Folder context menu action **Lock folder**.
- Settings page with its own independent unlock, covering password and hint management, searchable locked-folder picker, idle auto-lock and interface language.
- Password hashing with PBKDF2-HMAC-SHA256 (210,000 iterations, random salt) and a pure-JS fallback.
- Ten interface languages: English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch, Français, Español, Português (Brasil), Русский.
- Desktop and mobile support, plus unit tests for core logic, crypto, settings normalization and i18n parity.
