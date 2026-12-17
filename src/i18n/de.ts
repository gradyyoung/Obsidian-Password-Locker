import type { TranslationDictionary } from "./en";

export const de: TranslationDictionary = {
  "common.cancel": "Abbrechen",
  "common.unlock": "Entsperren",

  "command.lock": "Geschützte Ordner jetzt sperren",
  "command.unlock": "Password Locker entsperren",
  "command.openSettings": "Einstellungen für Password Locker öffnen",
  "menu.lockFolder": "Ordner sperren",

  "ribbon.locked": "Password Locker: gesperrt. Zum Entsperren klicken.",
  "ribbon.unlocked": "Password Locker: entsperrt. Zum sofortigen Sperren klicken.",
  "ribbon.inactive": "Password Locker: nicht eingerichtet. Zum Öffnen der Einstellungen klicken.",

  "notice.notConfigured": "Lege zuerst ein Passwort fest, um Password Locker zu aktivieren.",
  "notice.locked": "Gesperrt. Geschützte Dateien erfordern jetzt Ihr Passwort zum Öffnen.",
  "notice.autoLocked": "Password Locker wurde nach Inaktivität automatisch gesperrt.",
  "notice.passwordSet": "Passwort festgelegt. Password Locker ist jetzt aktiviert.",
  "notice.passwordChanged": "Passwort aktualisiert.",
  "notice.hintUpdated": "Passworthinweis aktualisiert.",
  "notice.nothingToUpdate": "Nichts geändert. Gib ein neues Passwort ein oder bearbeite den Hinweis.",
  "notice.currentPasswordWrong": "Das aktuelle Passwort ist falsch.",
  "notice.passwordTooShort": "Das Passwort muss mindestens {min} Zeichen lang sein.",
  "notice.passwordMismatch": "Die neuen Passwörter stimmen nicht überein.",
  "notice.folderAdded": "Ordner gesperrt: {path}",
  "notice.folderAddedUnlocked": "Ordner geschützt: {path}. Diese Sitzung ist noch entsperrt; klicken Sie auf „Jetzt sperren“, um sofort Ihr Passwort zu verlangen.",
  "notice.folderRemoved": "Aus den gesperrten Ordnern entfernt: {path}",
  "notice.folderExists": "Dieser Ordner ist bereits gesperrt.",
  "notice.folderCovered": "Dieser Ordner liegt bereits in einem gesperrten Ordner.",
  "notice.folderMissing": "Dieser Ordner wurde im Vault nicht gefunden.",
  "notice.folderRoot": "Der Vault-Stammordner kann nicht gesperrt werden. Wähle einen Unterordner.",

  "auth.title": "Password Locker entsperren",
  "auth.desc": "Gib dein Passwort ein, um gesperrte Notizen in dieser Sitzung anzusehen und zu durchsuchen.",
  "auth.placeholder": "Passwort",
  "auth.hint": "Hinweis: {hint}",
  "auth.noHint": "Kein Hinweis festgelegt.",
  "auth.wrong": "Falsches Passwort. Versuche es erneut.",
  "auth.checking": "Wird geprüft…",
  "auth.cancel": "Abbrechen",
  "auth.unlock": "Entsperren",

  "lockScreen.title": "Diese Notiz ist gesperrt",
  "lockScreen.desc": "Entsperren Sie Password Locker, um die Notiz anzuzeigen.",
  "lockScreen.button": "Entsperren",

  "search.tooltipUnlocked": "Entsperrt: Gesperrte Notizen sind in der Suche enthalten. Klicken zum Sperren.",
  "search.tooltipLocked": "Gesperrt: Gesperrte Notizen sind aus der Suche ausgeblendet. Klicken zum Entsperren.",
  "search.tooltipNoLocks": "Password Locker ist nicht aktiviert. Klicke, um die Einstellungen zu öffnen.",

  "explorer.badgeLocked": "Gesperrter Ordner. Zum Entsperren klicken.",
  "explorer.badgeUnlocked": "Für diese Sitzung entsperrt.",

  "confirm.removeFolderTitle": "Gesperrten Ordner entfernen?",
  "confirm.removeFolderBody": "„{path}“ ist dann nicht mehr passwortgeschützt.",
  "confirm.removeFolderButton": "Ordner entfernen",

  "settings.status.heading": "Status",
  "settings.status.locked": "Gesperrt",
  "settings.status.unlocked": "Entsperrt",
  "settings.status.inactive": "Nicht aktiv",
  "settings.status.lockedDesc": "Dateien in geschützten Ordnern erfordern Ihr Passwort, um geöffnet zu werden und in Suchergebnissen zu erscheinen.",
  "settings.status.unlockedDesc":
    'Für diese Sitzung entsperrt. Nach der eingestellten Leerlaufzeit oder per Klick auf "Jetzt sperren" wird erneut gesperrt.',
  "settings.status.noPasswordDesc": "Lege unten ein Passwort fest, um Password Locker zu aktivieren.",

  "settings.security.heading": "Wichtig",
  "settings.security.body":
    "Dieses Plugin beschränkt den Zugriff auf gesperrte Ordner nur in der Obsidian-Oberfläche. Dateien werden nicht verschlüsselt, umbenannt oder verschoben; wer Zugriff auf den Vault-Ordner auf dem Datenträger, auf andere Apps oder auf Synchronisierungstools hat, kann sie weiterhin lesen. Verwende es nicht als echte Verschlüsselung.",
  "settings.forgotPassword.title": "Passwort vergessen?",
  "settings.forgotPassword.body": "Die Dateien sind nicht verschlüsselt – löschen Sie data.json unter .obsidian/plugins/obsidian-password-locker, um die Sperre zu entfernen.",
  "settings.lock.title": "Einstellungen sind gesperrt",
  "settings.lock.desc": "Geben Sie Ihr Passwort ein, um Passwort, Hinweis, gesperrte Ordner, automatisches Sperren oder Sprache zu ändern.",


  "settings.password.headingSet": "Passwort festlegen",
  "settings.password.headingChange": "Passwort ändern",
  "settings.password.desc":
    "Das Passwort wird als gesalzener PBKDF2-Hash gespeichert. Es sichert nur diese UI-Sperre und kann deine Notizen nicht verschlüsseln.",
  "settings.password.current": "Aktuelles Passwort",
  "settings.password.currentPlaceholder": "Aktuelles Passwort eingeben",
  "settings.password.currentDesc": "Erforderlich, um Passwort oder Hinweis zu ändern.",
  "settings.password.new": "Neues Passwort",
  "settings.password.newPlaceholder": "Neues Passwort eingeben",
  "settings.password.newDesc": "Mindestens {min} Zeichen.",
  "settings.password.confirm": "Neues Passwort bestätigen",
  "settings.password.confirmPlaceholder": "Neues Passwort wiederholen",
  "settings.password.hint": "Passworthinweis",
  "settings.password.hintPlaceholder": "Optional, wird auf dem Entsperrbildschirm angezeigt",
  "settings.password.hintDesc": "Wird im Klartext gespeichert. Trage dort nicht das Passwort selbst ein.",
  "settings.password.setButton": "Passwort festlegen",
  "settings.password.updateButton": "Passwortänderungen speichern",

  "settings.folders.heading": "Gesperrte Ordner",
  "settings.folders.desc": "Im gesperrten Zustand ist zum Öffnen von Dateien und Unterordnern in diesen Ordnern Ihr Passwort erforderlich. Verschachtelte Ordner werden vom übergeordneten Ordner abgedeckt.",
  "settings.folders.needPassword": "Lege zuerst ein Passwort fest und wähle dann die zu sperrenden Ordner aus.",
  "settings.folders.add": "Ordner hinzufügen",
  "settings.folders.addDesc": "Wähle einen Ordner zum Schutz aus.",
  "settings.folders.addButton": "Ordner sperren",
  "settings.folders.removeButton": "Passwortschutz entfernen",
  "settings.folders.searchPlaceholder": "Ordner suchen oder Pfad eingeben",
  "settings.folders.noMatch": "Keine passenden Ordner.",
  "settings.folders.empty": "Noch keine Ordner gesperrt.",
  "settings.folders.noneAvailable": "Keine weiteren Ordner zum Sperren verfügbar.",
  "settings.folders.missing": "Ordner nicht im Vault gefunden",
  "settings.folders.removeAria": "Passwortschutz für {path} entfernen",

  "settings.autolock.heading": "Automatisches Sperren",
  "settings.autolock.name": "Nach Inaktivität sperren",
  "settings.autolock.desc":
    "Sperrt automatisch nach dieser Leerlaufzeit. Jeder Klick, Tipp, Scrollvorgang oder Tastendruck setzt den Timer zurück.",
  "settings.autolock.never": "Nie",
  "settings.autolock.minutes": "{count} Min.",

  "settings.language.heading": "Sprache",
  "settings.language.name": "Oberflächensprache",
  "settings.language.desc": "Obsidian folgen oder eine eigene Sprache für dieses Plugin wählen.",
  "settings.language.auto": "Obsidian folgen",

};
