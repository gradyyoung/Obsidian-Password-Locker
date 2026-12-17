import type { TranslationDictionary } from "./en";

export const ja: TranslationDictionary = {
  "common.cancel": "キャンセル",
  "common.unlock": "ロック解除",

  "command.lock": "保護フォルダを今すぐロック",
  "command.unlock": "パスワードロッカーをロック解除",
  "command.openSettings": "パスワードロッカーの設定を開く",
  "menu.lockFolder": "フォルダをロック",

  "ribbon.locked": "パスワードロッカー：ロック中。クリックでロック解除。",
  "ribbon.unlocked": "パスワードロッカー：ロック解除中。クリックで今すぐロック。",
  "ribbon.inactive": "パスワードロッカー：未設定。クリックで設定を開く。",

  "notice.notConfigured": "まずパスワードを設定してパスワードロックを有効にしてください。",
  "notice.locked": "ロックしました。保護されたファイルを開くにはパスワードが必要です。",
  "notice.autoLocked": "操作がないため、パスワードロッカーを自動でロックしました。",
  "notice.passwordSet": "パスワードを設定しました。パスワードロックが有効になりました。",
  "notice.passwordChanged": "パスワードを更新しました。",
  "notice.hintUpdated": "パスワードのヒントを更新しました。",
  "notice.nothingToUpdate": "変更はありません。新しいパスワードを入力するか、ヒントを編集してください。",
  "notice.currentPasswordWrong": "現在のパスワードが正しくありません。",
  "notice.passwordTooShort": "パスワードは {min} 文字以上にしてください。",
  "notice.passwordMismatch": "新しいパスワードが一致しません。",
  "notice.folderAdded": "フォルダをロックしました：{path}",
  "notice.folderAddedUnlocked": "フォルダを保護しました：{path}。このセッションはまだロック解除中のため、「今すぐロック」を押すとすぐにパスワードが必要になります。",
  "notice.folderRemoved": "ロック済みフォルダから削除しました：{path}",
  "notice.folderExists": "そのフォルダはすでにロックされています。",
  "notice.folderCovered": "そのフォルダはすでにロック済みフォルダの中にあります。",
  "notice.folderMissing": "この保管庫にそのフォルダが見つかりません。",
  "notice.folderRoot": "保管庫のルートはロックできません。サブフォルダを選択してください。",

  "auth.title": "パスワードロッカーをロック解除",
  "auth.desc": "このセッションでロック済みノートを表示・検索するにはパスワードを入力してください。",
  "auth.placeholder": "パスワード",
  "auth.hint": "ヒント：{hint}",
  "auth.noHint": "ヒントは設定されていません。",
  "auth.wrong": "パスワードが正しくありません。もう一度お試しください。",
  "auth.checking": "確認中…",
  "auth.cancel": "キャンセル",
  "auth.unlock": "ロック解除",

  "lockScreen.title": "このノートはロックされています",
  "lockScreen.desc": "ロックを解除するとノートを表示できます。",
  "lockScreen.button": "ロック解除",

  "search.tooltipUnlocked": "ロック解除中：ロック済みノートも検索できます。クリックでロック。",
  "search.tooltipLocked": "ロック中：ロック済みノートは検索されません。クリックでロック解除。",
  "search.tooltipNoLocks": "パスワードロックは無効です。クリックして設定を開きます。",

  "explorer.badgeLocked": "ロックされたフォルダ。クリックでロック解除。",
  "explorer.badgeUnlocked": "このセッションではロック解除済み。",

  "confirm.removeFolderTitle": "ロック済みフォルダを削除しますか？",
  "confirm.removeFolderBody": "「{path}」はパスワード保護されなくなります。",
  "confirm.removeFolderButton": "フォルダを削除",

  "settings.status.heading": "状態",
  "settings.status.locked": "ロック中",
  "settings.status.unlocked": "ロック解除中",
  "settings.status.inactive": "未設定",
  "settings.status.lockedDesc": "保護されたフォルダ内のファイルは、開くにも検索結果に表示されるにもパスワードが必要です。",
  "settings.status.unlockedDesc":
    "このセッションではロック解除されています。設定したアイドル時間が経過するか、「今すぐロック」をクリックすると再びロックされます。",
  "settings.status.noPasswordDesc": "下でパスワードを設定すると、パスワードロックが有効になります。",

  "settings.security.heading": "重要",
  "settings.security.body":
    "このプラグインは Obsidian の画面内でロック済みフォルダへのアクセスを制限するだけです。ファイルは暗号化・改名・移動されず、ディスク上の保管庫フォルダにアクセスできる人、他のアプリ、同期ツールは引き続き内容を読めます。本格的な暗号化として使用しないでください。",
  "settings.forgotPassword.title": "パスワードを忘れましたか？",
  "settings.forgotPassword.body": "ファイルは暗号化されていないため、.obsidian/plugins/obsidian-password-locker/data.json を削除するとロックを解除できます。",
  "settings.lock.title": "設定はロックされています",
  "settings.lock.desc": "パスワード、ヒント、ロックするフォルダ、自動ロック、言語を変更するにはパスワードを入力してください。",


  "settings.password.headingSet": "パスワードを設定",
  "settings.password.headingChange": "パスワードを変更",
  "settings.password.desc":
    "パスワードはソルト付き PBKDF2 ハッシュとして保存されます。この UI ロックを検証するだけで、ノートを暗号化するものではありません。",
  "settings.password.current": "現在のパスワード",
  "settings.password.currentPlaceholder": "現在のパスワードを入力",
  "settings.password.currentDesc": "パスワードやヒントを変更する場合に必要です。",
  "settings.password.new": "新しいパスワード",
  "settings.password.newPlaceholder": "新しいパスワードを入力",
  "settings.password.newDesc": "{min} 文字以上。",
  "settings.password.confirm": "新しいパスワードの確認",
  "settings.password.confirmPlaceholder": "新しいパスワードをもう一度入力",
  "settings.password.hint": "パスワードのヒント",
  "settings.password.hintPlaceholder": "任意。ロック解除画面に表示されます",
  "settings.password.hintDesc": "平文で保存されます。パスワードそのものは入力しないでください。",
  "settings.password.setButton": "パスワードを設定",
  "settings.password.updateButton": "パスワードの変更を保存",

  "settings.folders.heading": "ロック済みフォルダ",
  "settings.folders.desc": "ロック中は、これらのフォルダ内のファイルやサブフォルダを開くにはパスワードが必要です。ネストされたフォルダは親フォルダと一緒に保護されます。",
  "settings.folders.needPassword": "先にパスワードを設定してから、ロックするフォルダを選択してください。",
  "settings.folders.add": "フォルダを追加",
  "settings.folders.addDesc": "保護するフォルダを選択してください。",
  "settings.folders.addButton": "フォルダをロック",
  "settings.folders.removeButton": "パスワード保護を解除",
  "settings.folders.searchPlaceholder": "フォルダを検索、またはパスを入力",
  "settings.folders.noMatch": "一致するフォルダはありません。",
  "settings.folders.empty": "ロック済みフォルダはまだありません。",
  "settings.folders.noneAvailable": "ロックできるフォルダはこれ以上ありません。",
  "settings.folders.missing": "保管庫にフォルダが見つかりません",
  "settings.folders.removeAria": "{path} のパスワード保護を解除",

  "settings.autolock.heading": "自動ロック",
  "settings.autolock.name": "アイドル後にロック",
  "settings.autolock.desc":
    "この時間操作がないと自動でロックします。クリック、タップ、スクロール、キー入力のたびにタイマーがリセットされます。",
  "settings.autolock.never": "なし",
  "settings.autolock.minutes": "{count} 分",

  "settings.language.heading": "言語",
  "settings.language.name": "表示言語",
  "settings.language.desc": "Obsidian に従うか、このプラグインの言語を個別に選択します。",
  "settings.language.auto": "Obsidian に従う",

};
