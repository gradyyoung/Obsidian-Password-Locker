import type { TranslationDictionary } from "./en";

export const es: TranslationDictionary = {
  "common.cancel": "Cancelar",
  "common.unlock": "Desbloquear",

  "command.lock": "Bloquear ahora las carpetas protegidas",
  "command.unlock": "Desbloquear Password Locker",
  "command.openSettings": "Abrir la configuración de Password Locker",
  "menu.lockFolder": "Bloquear carpeta",

  "ribbon.locked": "Password Locker: bloqueado. Haz clic para desbloquear.",
  "ribbon.unlocked": "Password Locker: desbloqueado. Haz clic para bloquear ahora.",
  "ribbon.inactive": "Password Locker: no configurado. Haz clic para abrir la configuración.",

  "notice.notConfigured": "Primero establece una contraseña para activar Password Locker.",
  "notice.locked": "Bloqueado. Los archivos protegidos ahora requieren tu contraseña para abrirse.",
  "notice.autoLocked": "Password Locker se bloqueó automáticamente tras un periodo de inactividad.",
  "notice.passwordSet": "Contraseña establecida. Password Locker ya está activado.",
  "notice.passwordChanged": "Contraseña actualizada.",
  "notice.hintUpdated": "Pista de contraseña actualizada.",
  "notice.nothingToUpdate": "No hay cambios. Introduce una nueva contraseña o edita la pista.",
  "notice.currentPasswordWrong": "La contraseña actual es incorrecta.",
  "notice.passwordTooShort": "La contraseña debe tener al menos {min} caracteres.",
  "notice.passwordMismatch": "Las nuevas contraseñas no coinciden.",
  "notice.folderAdded": "Carpeta bloqueada: {path}",
  "notice.folderAddedUnlocked": "Carpeta protegida: {path}. Esta sesión sigue desbloqueada; usa «Bloquear ahora» para exigir tu contraseña de inmediato.",
  "notice.folderRemoved": "Eliminada de las carpetas bloqueadas: {path}",
  "notice.folderExists": "Esa carpeta ya está bloqueada.",
  "notice.folderCovered": "Esa carpeta ya está dentro de una carpeta bloqueada.",
  "notice.folderMissing": "No se encontró esa carpeta en esta bóveda.",
  "notice.folderRoot": "No se puede bloquear la raíz de la bóveda. Elige una subcarpeta.",

  "auth.title": "Desbloquear Password Locker",
  "auth.desc": "Introduce tu contraseña para ver y buscar notas bloqueadas durante esta sesión.",
  "auth.placeholder": "Contraseña",
  "auth.hint": "Pista: {hint}",
  "auth.noHint": "No se estableció ninguna pista.",
  "auth.wrong": "Contraseña incorrecta. Inténtalo de nuevo.",
  "auth.checking": "Comprobando…",
  "auth.cancel": "Cancelar",
  "auth.unlock": "Desbloquear",

  "lockScreen.title": "Esta nota está bloqueada",
  "lockScreen.desc": "Desbloquea Password Locker para ver la nota.",
  "lockScreen.button": "Desbloquear",

  "search.tooltipUnlocked": "Desbloqueado: las notas bloqueadas se incluyen en la búsqueda. Haz clic para bloquear.",
  "search.tooltipLocked": "Bloqueado: las notas bloqueadas se ocultan de la búsqueda. Haz clic para desbloquear.",
  "search.tooltipNoLocks": "Password Locker no está activado. Haz clic para abrir la configuración.",

  "explorer.badgeLocked": "Carpeta bloqueada. Haz clic para desbloquear.",
  "explorer.badgeUnlocked": "Desbloqueada durante esta sesión.",

  "confirm.removeFolderTitle": "¿Quitar la carpeta bloqueada?",
  "confirm.removeFolderBody": "«{path}» dejará de estar protegida con contraseña.",
  "confirm.removeFolderButton": "Quitar carpeta",

  "settings.status.heading": "Estado",
  "settings.status.locked": "Bloqueado",
  "settings.status.unlocked": "Desbloqueado",
  "settings.status.inactive": "Inactivo",
  "settings.status.lockedDesc": "Los archivos de las carpetas protegidas requieren tu contraseña para abrirse y para aparecer en los resultados de búsqueda.",
  "settings.status.unlockedDesc":
    "Desbloqueado durante esta sesión. Volverá a bloquearse tras el tiempo de inactividad configurado o al hacer clic en «Bloquear ahora».",
  "settings.status.noPasswordDesc": "Establece una contraseña abajo para activar Password Locker.",

  "settings.security.heading": "Importante",
  "settings.security.body":
    "Este complemento solo restringe el acceso a las carpetas bloqueadas dentro de la interfaz de Obsidian. Los archivos no se cifran, renombran ni mueven; cualquier persona con acceso a la carpeta de la bóveda en el disco, otra aplicación o una herramienta de sincronización todavía puede leerlos. No lo uses como cifrado real.",
  "settings.forgotPassword.title": "¿Olvidaste tu contraseña?",
  "settings.forgotPassword.body": "Los archivos no están cifrados: elimina data.json en .obsidian/plugins/obsidian-password-locker para quitar el bloqueo.",
  "settings.lock.title": "La configuración está bloqueada",
  "settings.lock.desc": "Introduce tu contraseña para cambiar la contraseña, la pista, las carpetas bloqueadas, el bloqueo automático o el idioma.",


  "settings.password.headingSet": "Establecer contraseña",
  "settings.password.headingChange": "Cambiar contraseña",
  "settings.password.desc":
    "La contraseña se guarda como un hash PBKDF2 con sal. Solo protege este bloqueo de interfaz; no puede cifrar tus notas.",
  "settings.password.current": "Contraseña actual",
  "settings.password.currentPlaceholder": "Introduce la contraseña actual",
  "settings.password.currentDesc": "Necesaria para cambiar la contraseña o la pista.",
  "settings.password.new": "Nueva contraseña",
  "settings.password.newPlaceholder": "Introduce una nueva contraseña",
  "settings.password.newDesc": "Al menos {min} caracteres.",
  "settings.password.confirm": "Confirmar nueva contraseña",
  "settings.password.confirmPlaceholder": "Repite la nueva contraseña",
  "settings.password.hint": "Pista de contraseña",
  "settings.password.hintPlaceholder": "Opcional, se muestra en la pantalla de desbloqueo",
  "settings.password.hintDesc": "Se guarda en texto plano. No escribas aquí la contraseña en sí.",
  "settings.password.setButton": "Establecer contraseña",
  "settings.password.updateButton": "Guardar cambios de contraseña",

  "settings.folders.heading": "Carpetas bloqueadas",
  "settings.folders.desc": "Mientras estén bloqueadas, abrir archivos y subcarpetas dentro de estas carpetas requiere tu contraseña. Las carpetas anidadas quedan cubiertas por su carpeta superior.",
  "settings.folders.needPassword": "Primero establece una contraseña y luego elige las carpetas que quieras bloquear.",
  "settings.folders.add": "Añadir una carpeta",
  "settings.folders.addDesc": "Elige una carpeta para proteger.",
  "settings.folders.addButton": "Bloquear carpeta",
  "settings.folders.removeButton": "Quitar protección con contraseña",
  "settings.folders.searchPlaceholder": "Busca o escribe la ruta de una carpeta",
  "settings.folders.noMatch": "No hay carpetas que coincidan.",
  "settings.folders.empty": "Aún no hay carpetas bloqueadas.",
  "settings.folders.noneAvailable": "No hay más carpetas disponibles para bloquear.",
  "settings.folders.missing": "Carpeta no encontrada en la bóveda",
  "settings.folders.removeAria": "Quitar la protección con contraseña de {path}",

  "settings.autolock.heading": "Bloqueo automático",
  "settings.autolock.name": "Bloquear tras inactividad",
  "settings.autolock.desc":
    "Bloquea automáticamente tras este tiempo de inactividad. Cualquier clic, toque, desplazamiento o pulsación de tecla reinicia el temporizador.",
  "settings.autolock.never": "Nunca",
  "settings.autolock.minutes": "{count} min",

  "settings.language.heading": "Idioma",
  "settings.language.name": "Idioma de la interfaz",
  "settings.language.desc": "Seguir a Obsidian o elegir un idioma para este complemento.",
  "settings.language.auto": "Seguir a Obsidian",

};
