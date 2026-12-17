import type { TranslationDictionary } from "./en";

export const ru: TranslationDictionary = {
  "common.cancel": "Отмена",
  "common.unlock": "Разблокировать",

  "command.lock": "Заблокировать защищённые папки сейчас",
  "command.unlock": "Разблокировать Password Locker",
  "command.openSettings": "Открыть настройки Password Locker",
  "menu.lockFolder": "Заблокировать папку",

  "ribbon.locked": "Password Locker: заблокировано. Нажмите, чтобы разблокировать.",
  "ribbon.unlocked": "Password Locker: разблокировано. Нажмите, чтобы заблокировать сейчас.",
  "ribbon.inactive": "Password Locker: не настроено. Нажмите, чтобы открыть настройки.",

  "notice.notConfigured": "Сначала задайте пароль, чтобы включить Password Locker.",
  "notice.locked": "Заблокировано. Для открытия защищённых файлов теперь требуется пароль.",
  "notice.autoLocked": "Password Locker автоматически заблокирован из-за отсутствия активности.",
  "notice.passwordSet": "Пароль задан. Password Locker теперь включён.",
  "notice.passwordChanged": "Пароль обновлён.",
  "notice.hintUpdated": "Подсказка к паролю обновлена.",
  "notice.nothingToUpdate": "Ничего не изменено. Введите новый пароль или измените подсказку.",
  "notice.currentPasswordWrong": "Неверный текущий пароль.",
  "notice.passwordTooShort": "Пароль должен содержать не менее {min} символов.",
  "notice.passwordMismatch": "Новые пароли не совпадают.",
  "notice.folderAdded": "Папка заблокирована: {path}",
  "notice.folderAddedUnlocked": "Папка защищена: {path}. Текущий сеанс всё ещё разблокирован — нажмите «Заблокировать сейчас», чтобы сразу запрашивать пароль.",
  "notice.folderRemoved": "Удалено из заблокированных папок: {path}",
  "notice.folderExists": "Эта папка уже заблокирована.",
  "notice.folderCovered": "Эта папка уже находится внутри заблокированной папки.",
  "notice.folderMissing": "Папка не найдена в этом хранилище.",
  "notice.folderRoot": "Корневую папку хранилища нельзя заблокировать. Выберите вложенную папку.",

  "auth.title": "Разблокировать Password Locker",
  "auth.desc": "Введите пароль, чтобы просматривать и искать заблокированные заметки в этом сеансе.",
  "auth.placeholder": "Пароль",
  "auth.hint": "Подсказка: {hint}",
  "auth.noHint": "Подсказка не задана.",
  "auth.wrong": "Неверный пароль. Попробуйте ещё раз.",
  "auth.checking": "Проверка…",
  "auth.cancel": "Отмена",
  "auth.unlock": "Разблокировать",

  "lockScreen.title": "Эта заметка заблокирована",
  "lockScreen.desc": "Разблокируйте Password Locker, чтобы просмотреть заметку.",
  "lockScreen.button": "Разблокировать",

  "search.tooltipUnlocked": "Разблокировано: заблокированные заметки включены в поиск. Нажмите, чтобы заблокировать.",
  "search.tooltipLocked": "Заблокировано: заблокированные заметки скрыты из поиска. Нажмите, чтобы разблокировать.",
  "search.tooltipNoLocks": "Password Locker не включён. Нажмите, чтобы открыть настройки.",

  "explorer.badgeLocked": "Заблокированная папка. Нажмите, чтобы разблокировать.",
  "explorer.badgeUnlocked": "Разблокировано в этом сеансе.",

  "confirm.removeFolderTitle": "Удалить заблокированную папку?",
  "confirm.removeFolderBody": "«{path}» больше не будет защищена паролем.",
  "confirm.removeFolderButton": "Удалить папку",

  "settings.status.heading": "Состояние",
  "settings.status.locked": "Заблокировано",
  "settings.status.unlocked": "Разблокировано",
  "settings.status.inactive": "Не активно",
  "settings.status.lockedDesc": "Файлы в защищённых папках требуют пароль и для открытия, и для появления в результатах поиска.",
  "settings.status.unlockedDesc":
    "Разблокировано в этом сеансе. Блокировка снова сработает после заданного времени бездействия или при нажатии «Заблокировать сейчас».",
  "settings.status.noPasswordDesc": "Задайте пароль ниже, чтобы включить Password Locker.",

  "settings.security.heading": "Важно",
  "settings.security.body":
    "Плагин только ограничивает доступ к заблокированным папкам внутри интерфейса Obsidian. Файлы не шифруются, не переименовываются и не перемещаются; любой, у кого есть доступ к папке хранилища на диске, другому приложению или инструменту синхронизации, всё ещё может их прочитать. Не используйте это как настоящую защиту шифрованием.",
  "settings.forgotPassword.title": "Забыли пароль?",
  "settings.forgotPassword.body": "Файлы не зашифрованы — удалите data.json в .obsidian/plugins/obsidian-password-locker, чтобы снять блокировку.",
  "settings.lock.title": "Настройки заблокированы",
  "settings.lock.desc": "Введите пароль, чтобы изменить пароль, подсказку, заблокированные папки, автоблокировку или язык.",


  "settings.password.headingSet": "Задать пароль",
  "settings.password.headingChange": "Изменить пароль",
  "settings.password.desc":
    "Пароль хранится в виде хеша PBKDF2 с солью. Он защищает только этот интерфейсный замок и не может зашифровать заметки.",
  "settings.password.current": "Текущий пароль",
  "settings.password.currentPlaceholder": "Введите текущий пароль",
  "settings.password.currentDesc": "Требуется для изменения пароля или подсказки.",
  "settings.password.new": "Новый пароль",
  "settings.password.newPlaceholder": "Введите новый пароль",
  "settings.password.newDesc": "Не менее {min} символов.",
  "settings.password.confirm": "Подтвердите новый пароль",
  "settings.password.confirmPlaceholder": "Повторите новый пароль",
  "settings.password.hint": "Подсказка к паролю",
  "settings.password.hintPlaceholder": "Необязательно, показывается на экране разблокировки",
  "settings.password.hintDesc": "Хранится в открытом виде. Не указывайте здесь сам пароль.",
  "settings.password.setButton": "Задать пароль",
  "settings.password.updateButton": "Сохранить изменения пароля",

  "settings.folders.heading": "Заблокированные папки",
  "settings.folders.desc": "Пока папки заблокированы, для открытия файлов и вложенных папок в них требуется пароль. Вложенные папки защищаются вместе с родительской.",
  "settings.folders.needPassword": "Сначала задайте пароль, затем выберите папки для блокировки.",
  "settings.folders.add": "Добавить папку",
  "settings.folders.addDesc": "Выберите папку для защиты.",
  "settings.folders.addButton": "Заблокировать папку",
  "settings.folders.removeButton": "Снять защиту паролем",
  "settings.folders.searchPlaceholder": "Найдите папку или введите путь",
  "settings.folders.noMatch": "Подходящих папок нет.",
  "settings.folders.empty": "Заблокированных папок пока нет.",
  "settings.folders.noneAvailable": "Больше нет папок, доступных для блокировки.",
  "settings.folders.missing": "Папка не найдена в хранилище",
  "settings.folders.removeAria": "Снять защиту паролем с {path}",

  "settings.autolock.heading": "Автоблокировка",
  "settings.autolock.name": "Блокировать после бездействия",
  "settings.autolock.desc":
    "Автоматически блокирует после указанного времени бездействия. Любой клик, касание, прокрутка или нажатие клавиши сбрасывают таймер.",
  "settings.autolock.never": "Никогда",
  "settings.autolock.minutes": "{count} мин",

  "settings.language.heading": "Язык",
  "settings.language.name": "Язык интерфейса",
  "settings.language.desc": "Следовать языку Obsidian или выбрать язык для этого плагина.",
  "settings.language.auto": "Как в Obsidian",

};
