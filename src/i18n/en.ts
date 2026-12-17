export const en = {
  // Common
  "common.cancel": "Cancel",
  "common.unlock": "Unlock",

  // Commands
  "command.lock": "Lock locked folders now",
  "command.unlock": "Unlock Password Locker",
  "command.openSettings": "Open Password Locker settings",
  "menu.lockFolder": "Lock folder",

  // Ribbon
  "ribbon.locked": "Password Locker: locked. Click to unlock.",
  "ribbon.unlocked": "Password Locker: unlocked. Click to lock now.",
  "ribbon.inactive": "Password Locker: not configured. Click to open settings.",

  // Notices
  "notice.notConfigured": "Set a password first to enable Password Locker.",
  "notice.locked": "Locked. Protected files now require your password to open.",
  "notice.autoLocked": "Password Locker locked automatically after inactivity.",
  "notice.passwordSet": "Password set. Password Locker is now enabled.",
  "notice.passwordChanged": "Password updated.",
  "notice.hintUpdated": "Password hint updated.",
  "notice.nothingToUpdate": "Nothing changed. Enter a new password or edit the hint.",
  "notice.currentPasswordWrong": "Current password is incorrect.",
  "notice.passwordTooShort": "Password must be at least {min} characters.",
  "notice.passwordMismatch": "The new passwords do not match.",
  "notice.folderAdded": "Folder locked: {path}",
  "notice.folderAddedUnlocked": "Folder protected: {path}. This session is still unlocked; use \"Lock now\" to require your password immediately.",
  "notice.folderRemoved": "Removed from locked folders: {path}",
  "notice.folderExists": "That folder is already locked.",
  "notice.folderCovered": "That folder is already inside a locked folder.",
  "notice.folderMissing": "Folder not found in this vault.",
  "notice.folderRoot": "The vault root cannot be locked. Choose a subfolder.",

  // Unlock dialog
  "auth.title": "Unlock Password Locker",
  "auth.desc": "Enter your password to view and search locked notes for this session.",
  "auth.placeholder": "Password",
  "auth.hint": "Hint: {hint}",
  "auth.noHint": "No hint was set.",
  "auth.wrong": "Incorrect password. Try again.",
  "auth.checking": "Checking…",
  "auth.cancel": "Cancel",
  "auth.unlock": "Unlock",

  // Lock screen shown instead of a locked note
  "lockScreen.title": "This note is locked",
  "lockScreen.desc": "Unlock Password Locker to view the note.",
  "lockScreen.button": "Unlock",

  // Search lock button (mirrors the global lock state)
  "search.tooltipUnlocked": "Unlocked: locked notes are included in search. Click to lock.",
  "search.tooltipLocked": "Locked: locked notes are hidden from search. Click to unlock.",
  "search.tooltipNoLocks": "Password Locker is not enabled. Click to open settings.",

  // File explorer
  "explorer.badgeLocked": "Locked folder. Click to unlock.",
  "explorer.badgeUnlocked": "Unlocked for this session.",

  // Confirmation dialogs
  "confirm.removeFolderTitle": "Remove locked folder?",
  "confirm.removeFolderBody": "“{path}” will no longer be password protected.",
  "confirm.removeFolderButton": "Remove folder",

  // Settings
  "settings.status.heading": "Status",
  "settings.status.locked": "Locked",
  "settings.status.unlocked": "Unlocked",
  "settings.status.inactive": "Not active",
  "settings.status.lockedDesc": "Files in protected folders require your password to open and to appear in search results.",
  "settings.status.unlockedDesc":
    'Unlocked for this session. It will lock again after the configured idle time, or when you click "Lock now".',
  "settings.status.noPasswordDesc": "Set a password below to enable Password Locker.",

  "settings.security.heading": "Important",
  "settings.security.body":
    "This plugin only restricts access to locked folders inside the Obsidian interface. Files are not encrypted, renamed or moved, and anyone with access to the vault folder on disk, another app or a sync tool can still read them. Do not use it as real encryption.",

  "settings.forgotPassword.title": "Forgot your password?",
  "settings.forgotPassword.body": "Files are not encrypted, so you can remove the lock by deleting data.json in .obsidian/plugins/obsidian-password-locker.",
  "settings.lock.title": "Settings are locked",
  "settings.lock.desc": "Enter your password to change the password, hint, locked folders, auto-lock or language.",

  "settings.password.headingSet": "Set password",
  "settings.password.headingChange": "Change password",
  "settings.password.desc":
    "The password is stored as a salted PBKDF2 hash. It only gates this UI lock; it cannot encrypt your notes.",
  "settings.password.current": "Current password",
  "settings.password.currentPlaceholder": "Enter current password",
  "settings.password.currentDesc": "Required to change the password or hint.",
  "settings.password.new": "New password",
  "settings.password.newPlaceholder": "Enter a new password",
  "settings.password.newDesc": "At least {min} characters.",
  "settings.password.confirm": "Confirm new password",
  "settings.password.confirmPlaceholder": "Repeat the new password",
  "settings.password.hint": "Password hint",
  "settings.password.hintPlaceholder": "Optional, shown on the unlock screen",
  "settings.password.hintDesc": "Stored in plain text. Do not put the password itself here.",
  "settings.password.setButton": "Set password",
  "settings.password.updateButton": "Save password changes",

  "settings.folders.heading": "Locked folders",
  "settings.folders.desc": "While locked, opening files and subfolders in these folders requires your password. Nested folders are covered by their parent.",
  "settings.folders.needPassword": "Set a password first, then choose folders to lock.",
  "settings.folders.add": "Add a folder",
  "settings.folders.addDesc": "Choose a folder to protect.",
  "settings.folders.addButton": "Lock folder",
  "settings.folders.removeButton": "Remove password protection",
  "settings.folders.searchPlaceholder": "Search or type a folder path",
  "settings.folders.noMatch": "No matching folders.",
  "settings.folders.empty": "No folders are locked yet.",
  "settings.folders.noneAvailable": "No more folders are available to lock.",
  "settings.folders.missing": "Folder not found in vault",
  "settings.folders.removeAria": "Remove password protection from {path}",

  "settings.autolock.heading": "Auto-lock",
  "settings.autolock.name": "Lock after inactivity",
  "settings.autolock.desc":
    "Locks the locker automatically after this much idle time. Any click, tap, scroll or key press resets the timer.",
  "settings.autolock.never": "Never",
  "settings.autolock.minutes": "{count} min",

  "settings.language.heading": "Language",
  "settings.language.name": "Interface language",
  "settings.language.desc": "Follow Obsidian or choose a language for this plugin.",
  "settings.language.auto": "Follow Obsidian",

} as const;

export type TranslationKey = keyof typeof en;
export type TranslationDictionary = Record<TranslationKey, string>;
