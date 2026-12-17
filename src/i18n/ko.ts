import type { TranslationDictionary } from "./en";

export const ko: TranslationDictionary = {
  "common.cancel": "취소",
  "common.unlock": "잠금 해제",

  "command.lock": "보호된 폴더 지금 잠금",
  "command.unlock": "비밀번호 잠금장치 잠금 해제",
  "command.openSettings": "비밀번호 잠금장치 설정 열기",
  "menu.lockFolder": "폴더 잠금",

  "ribbon.locked": "비밀번호 잠금장치: 잠김. 클릭하여 잠금 해제.",
  "ribbon.unlocked": "비밀번호 잠금장치: 잠금 해제됨. 클릭하여 지금 잠금.",
  "ribbon.inactive": "비밀번호 잠금장치: 설정되지 않음. 클릭하여 설정 열기.",

  "notice.notConfigured": "먼저 비밀번호를 설정하여 비밀번호 잠금을 활성화하세요.",
  "notice.locked": "잠겼습니다. 보호된 파일을 열려면 이제 비밀번호가 필요합니다.",
  "notice.autoLocked": "일정 시간 동안 활동이 없어 비밀번호 잠금장치가 자동으로 잠겼습니다.",
  "notice.passwordSet": "비밀번호가 설정되었습니다. 비밀번호 잠금이 활성화되었습니다.",
  "notice.passwordChanged": "비밀번호가 업데이트되었습니다.",
  "notice.hintUpdated": "비밀번호 힌트가 업데이트되었습니다.",
  "notice.nothingToUpdate": "변경된 내용이 없습니다. 새 비밀번호를 입력하거나 힌트를 수정하세요.",
  "notice.currentPasswordWrong": "현재 비밀번호가 올바르지 않습니다.",
  "notice.passwordTooShort": "비밀번호는 {min}자 이상이어야 합니다.",
  "notice.passwordMismatch": "새 비밀번호가 일치하지 않습니다.",
  "notice.folderAdded": "폴더가 잠겼습니다: {path}",
  "notice.folderAddedUnlocked": "폴더가 보호되었습니다: {path}. 이번 세션은 아직 잠금 해제 상태이므로 ‘지금 잠금’을 누르면 즉시 비밀번호가 필요합니다.",
  "notice.folderRemoved": "잠긴 폴더에서 제거됨: {path}",
  "notice.folderExists": "이미 잠긴 폴더입니다.",
  "notice.folderCovered": "이미 잠긴 폴더 안에 있는 폴더입니다.",
  "notice.folderMissing": "보관함에서 해당 폴더를 찾을 수 없습니다.",
  "notice.folderRoot": "보관함 루트는 잠글 수 없습니다. 하위 폴더를 선택하세요.",

  "auth.title": "비밀번호 잠금장치 잠금 해제",
  "auth.desc": "이 세션에서 잠긴 노트를 보고 검색하려면 비밀번호를 입력하세요.",
  "auth.placeholder": "비밀번호",
  "auth.hint": "힌트: {hint}",
  "auth.noHint": "설정된 힌트가 없습니다.",
  "auth.wrong": "비밀번호가 올바르지 않습니다. 다시 시도하세요.",
  "auth.checking": "확인 중…",
  "auth.cancel": "취소",
  "auth.unlock": "잠금 해제",

  "lockScreen.title": "이 노트는 잠겨 있습니다",
  "lockScreen.desc": "잠금을 해제하면 노트를 볼 수 있습니다.",
  "lockScreen.button": "잠금 해제",

  "search.tooltipUnlocked": "잠금 해제됨: 잠긴 노트도 검색됩니다. 클릭하여 잠그세요.",
  "search.tooltipLocked": "잠김: 잠긴 노트는 검색에서 제외됩니다. 클릭하여 잠금 해제하세요.",
  "search.tooltipNoLocks": "비밀번호 잠금이 비활성화되어 있습니다. 클릭하여 설정을 여세요.",

  "explorer.badgeLocked": "잠긴 폴더. 클릭하여 잠금 해제.",
  "explorer.badgeUnlocked": "이 세션에서 잠금 해제됨.",

  "confirm.removeFolderTitle": "잠긴 폴더를 제거할까요?",
  "confirm.removeFolderBody": "“{path}”은(는) 더 이상 비밀번호로 보호되지 않습니다.",
  "confirm.removeFolderButton": "폴더 제거",

  "settings.status.heading": "상태",
  "settings.status.locked": "잠김",
  "settings.status.unlocked": "잠금 해제됨",
  "settings.status.inactive": "설정되지 않음",
  "settings.status.lockedDesc": "보호된 폴더의 파일은 열기 위해서도, 검색 결과에 나타나기 위해서도 비밀번호가 필요합니다.",
  "settings.status.unlockedDesc":
    '이 세션에서 잠금 해제되었습니다. 설정한 유휴 시간이 지나거나 "지금 잠금"을 클릭하면 다시 잠깁니다.',
  "settings.status.noPasswordDesc": "아래에서 비밀번호를 설정하면 비밀번호 잠금이 활성화됩니다.",

  "settings.security.heading": "중요",
  "settings.security.body":
    "이 플러그인은 Obsidian 인터페이스에서 잠긴 폴더에 대한 접근을 제한할 뿐입니다. 파일은 암호화, 이름 변경 또는 이동되지 않으며, 디스크의 보관함 폴더에 접근할 수 있는 사람, 다른 앱 또는 동기화 도구는 계속 읽을 수 있습니다. 실제 암호화 용도로 사용하지 마세요.",
  "settings.forgotPassword.title": "비밀번호를 잊으셨나요?",
  "settings.forgotPassword.body": "파일은 암호화되지 않았으므로 .obsidian/plugins/obsidian-password-locker/data.json을 삭제하면 잠금을 해제할 수 있습니다.",
  "settings.lock.title": "설정이 잠겨 있습니다",
  "settings.lock.desc": "비밀번호, 힌트, 잠긴 폴더, 자동 잠금, 언어를 변경하려면 비밀번호를 입력하세요.",


  "settings.password.headingSet": "비밀번호 설정",
  "settings.password.headingChange": "비밀번호 변경",
  "settings.password.desc":
    "비밀번호는 솔트가 추가된 PBKDF2 해시로 저장됩니다. 이 UI 잠금을 확인하는 용도일 뿐 노트를 암호화하지는 않습니다.",
  "settings.password.current": "현재 비밀번호",
  "settings.password.currentPlaceholder": "현재 비밀번호 입력",
  "settings.password.currentDesc": "비밀번호나 힌트를 변경하려면 필요합니다.",
  "settings.password.new": "새 비밀번호",
  "settings.password.newPlaceholder": "새 비밀번호 입력",
  "settings.password.newDesc": "{min}자 이상.",
  "settings.password.confirm": "새 비밀번호 확인",
  "settings.password.confirmPlaceholder": "새 비밀번호 다시 입력",
  "settings.password.hint": "비밀번호 힌트",
  "settings.password.hintPlaceholder": "선택 사항, 잠금 해제 화면에 표시됨",
  "settings.password.hintDesc": "일반 텍스트로 저장됩니다. 비밀번호 자체는 입력하지 마세요.",
  "settings.password.setButton": "비밀번호 설정",
  "settings.password.updateButton": "비밀번호 변경 저장",

  "settings.folders.heading": "잠긴 폴더",
  "settings.folders.desc": "잠금 상태에서는 이 폴더의 파일과 하위 폴더를 열려면 비밀번호가 필요합니다. 중첩된 폴더는 상위 폴더와 함께 보호됩니다.",
  "settings.folders.needPassword": "먼저 비밀번호를 설정한 다음 잠글 폴더를 선택하세요.",
  "settings.folders.add": "폴더 추가",
  "settings.folders.addDesc": "보호할 폴더를 선택하세요.",
  "settings.folders.addButton": "폴더 잠금",
  "settings.folders.removeButton": "비밀번호 보호 제거",
  "settings.folders.searchPlaceholder": "폴더 검색 또는 경로 입력",
  "settings.folders.noMatch": "일치하는 폴더가 없습니다.",
  "settings.folders.empty": "아직 잠긴 폴더가 없습니다.",
  "settings.folders.noneAvailable": "더 이상 잠글 수 있는 폴더가 없습니다.",
  "settings.folders.missing": "보관함에서 폴더를 찾을 수 없음",
  "settings.folders.removeAria": "{path}의 비밀번호 보호 제거",

  "settings.autolock.heading": "자동 잠금",
  "settings.autolock.name": "유휴 후 잠금",
  "settings.autolock.desc":
    "이 시간 동안 활동이 없으면 자동으로 잠깁니다. 클릭, 탭, 스크롤 또는 키 입력 시 타이머가 초기화됩니다.",
  "settings.autolock.never": "사용 안 함",
  "settings.autolock.minutes": "{count}분",

  "settings.language.heading": "언어",
  "settings.language.name": "인터페이스 언어",
  "settings.language.desc": "Obsidian을 따르거나 이 플러그인에 사용할 언어를 선택하세요.",
  "settings.language.auto": "Obsidian 따르기",

};
