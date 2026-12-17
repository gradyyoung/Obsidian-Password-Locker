import type { TranslationDictionary } from "./en";

export const fr: TranslationDictionary = {
  "common.cancel": "Annuler",
  "common.unlock": "Déverrouiller",

  "command.lock": "Verrouiller maintenant les dossiers protégés",
  "command.unlock": "Déverrouiller Password Locker",
  "command.openSettings": "Ouvrir les paramètres de Password Locker",
  "menu.lockFolder": "Verrouiller le dossier",

  "ribbon.locked": "Password Locker : verrouillé. Cliquez pour déverrouiller.",
  "ribbon.unlocked": "Password Locker : déverrouillé. Cliquez pour verrouiller maintenant.",
  "ribbon.inactive": "Password Locker : non configuré. Cliquez pour ouvrir les paramètres.",

  "notice.notConfigured": "Définissez d'abord un mot de passe pour activer Password Locker.",
  "notice.locked": "Verrouillé. Les fichiers protégés nécessitent désormais votre mot de passe pour être ouverts.",
  "notice.autoLocked": "Password Locker s'est verrouillé automatiquement après une période d'inactivité.",
  "notice.passwordSet": "Mot de passe défini. Password Locker est maintenant activé.",
  "notice.passwordChanged": "Mot de passe mis à jour.",
  "notice.hintUpdated": "Indice de mot de passe mis à jour.",
  "notice.nothingToUpdate": "Aucune modification. Saisissez un nouveau mot de passe ou modifiez l'indice.",
  "notice.currentPasswordWrong": "Le mot de passe actuel est incorrect.",
  "notice.passwordTooShort": "Le mot de passe doit contenir au moins {min} caractères.",
  "notice.passwordMismatch": "Les nouveaux mots de passe ne correspondent pas.",
  "notice.folderAdded": "Dossier verrouillé : {path}",
  "notice.folderAddedUnlocked": "Dossier protégé : {path}. Cette session est encore déverrouillée ; utilisez « Verrouiller maintenant » pour exiger votre mot de passe immédiatement.",
  "notice.folderRemoved": "Retiré des dossiers verrouillés : {path}",
  "notice.folderExists": "Ce dossier est déjà verrouillé.",
  "notice.folderCovered": "Ce dossier se trouve déjà dans un dossier verrouillé.",
  "notice.folderMissing": "Dossier introuvable dans ce coffre.",
  "notice.folderRoot": "La racine du coffre ne peut pas être verrouillée. Choisissez un sous-dossier.",

  "auth.title": "Déverrouiller Password Locker",
  "auth.desc": "Saisissez votre mot de passe pour consulter et rechercher les notes verrouillées pendant cette session.",
  "auth.placeholder": "Mot de passe",
  "auth.hint": "Indice : {hint}",
  "auth.noHint": "Aucun indice défini.",
  "auth.wrong": "Mot de passe incorrect. Réessayez.",
  "auth.checking": "Vérification…",
  "auth.cancel": "Annuler",
  "auth.unlock": "Déverrouiller",

  "lockScreen.title": "Cette note est verrouillée",
  "lockScreen.desc": "Déverrouillez Password Locker pour consulter la note.",
  "lockScreen.button": "Déverrouiller",

  "search.tooltipUnlocked": "Déverrouillé : les notes verrouillées sont incluses dans la recherche. Cliquez pour verrouiller.",
  "search.tooltipLocked": "Verrouillé : les notes verrouillées sont masquées de la recherche. Cliquez pour déverrouiller.",
  "search.tooltipNoLocks": "Password Locker n'est pas activé. Cliquez pour ouvrir les paramètres.",

  "explorer.badgeLocked": "Dossier verrouillé. Cliquez pour déverrouiller.",
  "explorer.badgeUnlocked": "Déverrouillé pour cette session.",

  "confirm.removeFolderTitle": "Retirer le dossier verrouillé ?",
  "confirm.removeFolderBody": "« {path} » ne sera plus protégé par mot de passe.",
  "confirm.removeFolderButton": "Retirer le dossier",

  "settings.status.heading": "État",
  "settings.status.locked": "Verrouillé",
  "settings.status.unlocked": "Déverrouillé",
  "settings.status.inactive": "Inactif",
  "settings.status.lockedDesc": "Les fichiers des dossiers protégés nécessitent votre mot de passe pour être ouverts et pour apparaître dans les résultats de recherche.",
  "settings.status.unlockedDesc":
    "Déverrouillé pour cette session. Le verrou se réactivera après le délai d'inactivité configuré ou lorsque vous cliquerez sur « Verrouiller maintenant ».",
  "settings.status.noPasswordDesc": "Définissez un mot de passe ci-dessous pour activer Password Locker.",

  "settings.security.heading": "Important",
  "settings.security.body":
    "Ce plugin limite uniquement l'accès aux dossiers verrouillés dans l'interface d'Obsidian. Les fichiers ne sont ni chiffrés, ni renommés, ni déplacés ; toute personne ayant accès au dossier du coffre sur le disque, à une autre application ou à un outil de synchronisation peut toujours les lire. Ne l'utilisez pas comme un véritable chiffrement.",
  "settings.forgotPassword.title": "Mot de passe oublié ?",
  "settings.forgotPassword.body": "Les fichiers ne sont pas chiffrés : supprimez data.json dans .obsidian/plugins/obsidian-password-locker pour retirer le verrouillage.",
  "settings.lock.title": "Les paramètres sont verrouillés",
  "settings.lock.desc": "Saisissez votre mot de passe pour modifier le mot de passe, l'indice, les dossiers verrouillés, le verrouillage automatique ou la langue.",


  "settings.password.headingSet": "Définir le mot de passe",
  "settings.password.headingChange": "Modifier le mot de passe",
  "settings.password.desc":
    "Le mot de passe est stocké sous forme de hachage PBKDF2 salé. Il ne protège que ce verrou d'interface et ne peut pas chiffrer vos notes.",
  "settings.password.current": "Mot de passe actuel",
  "settings.password.currentPlaceholder": "Saisissez le mot de passe actuel",
  "settings.password.currentDesc": "Requis pour modifier le mot de passe ou l'indice.",
  "settings.password.new": "Nouveau mot de passe",
  "settings.password.newPlaceholder": "Saisissez un nouveau mot de passe",
  "settings.password.newDesc": "Au moins {min} caractères.",
  "settings.password.confirm": "Confirmer le nouveau mot de passe",
  "settings.password.confirmPlaceholder": "Répétez le nouveau mot de passe",
  "settings.password.hint": "Indice de mot de passe",
  "settings.password.hintPlaceholder": "Facultatif, affiché sur l'écran de déverrouillage",
  "settings.password.hintDesc": "Stocké en clair. N'y mettez pas le mot de passe lui-même.",
  "settings.password.setButton": "Définir le mot de passe",
  "settings.password.updateButton": "Enregistrer les modifications",

  "settings.folders.heading": "Dossiers verrouillés",
  "settings.folders.desc": "Lorsqu'ils sont verrouillés, l'ouverture des fichiers et sous-dossiers de ces dossiers nécessite votre mot de passe. Les dossiers imbriqués sont couverts par leur parent.",
  "settings.folders.needPassword": "Définissez d'abord un mot de passe, puis choisissez les dossiers à verrouiller.",
  "settings.folders.add": "Ajouter un dossier",
  "settings.folders.addDesc": "Choisissez un dossier à protéger.",
  "settings.folders.addButton": "Verrouiller le dossier",
  "settings.folders.removeButton": "Retirer la protection",
  "settings.folders.searchPlaceholder": "Rechercher ou saisir un chemin de dossier",
  "settings.folders.noMatch": "Aucun dossier correspondant.",
  "settings.folders.empty": "Aucun dossier verrouillé.",
  "settings.folders.noneAvailable": "Aucun autre dossier disponible à verrouiller.",
  "settings.folders.missing": "Dossier introuvable dans le coffre",
  "settings.folders.removeAria": "Retirer la protection par mot de passe de {path}",

  "settings.autolock.heading": "Verrouillage automatique",
  "settings.autolock.name": "Verrouiller après inactivité",
  "settings.autolock.desc":
    "Verrouille automatiquement après ce délai d'inactivité. Chaque clic, appui, défilement ou touche de clavier réinitialise le minuteur.",
  "settings.autolock.never": "Jamais",
  "settings.autolock.minutes": "{count} min",

  "settings.language.heading": "Langue",
  "settings.language.name": "Langue de l'interface",
  "settings.language.desc": "Suivre Obsidian ou choisir une langue pour ce plugin.",
  "settings.language.auto": "Suivre Obsidian",

};
