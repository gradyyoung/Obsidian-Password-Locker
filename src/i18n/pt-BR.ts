import type { TranslationDictionary } from "./en";

export const ptBR: TranslationDictionary = {
  "common.cancel": "Cancelar",
  "common.unlock": "Desbloquear",

  "command.lock": "Bloquear agora as pastas protegidas",
  "command.unlock": "Desbloquear o Password Locker",
  "command.openSettings": "Abrir configurações do Password Locker",
  "menu.lockFolder": "Bloquear pasta",

  "ribbon.locked": "Password Locker: bloqueado. Clique para desbloquear.",
  "ribbon.unlocked": "Password Locker: desbloqueado. Clique para bloquear agora.",
  "ribbon.inactive": "Password Locker: não configurado. Clique para abrir as configurações.",

  "notice.notConfigured": "Defina primeiro uma senha para ativar o Password Locker.",
  "notice.locked": "Bloqueado. Os arquivos protegidos agora exigem sua senha para abrir.",
  "notice.autoLocked": "O Password Locker foi bloqueado automaticamente após inatividade.",
  "notice.passwordSet": "Senha definida. O Password Locker está ativado.",
  "notice.passwordChanged": "Senha atualizada.",
  "notice.hintUpdated": "Dica de senha atualizada.",
  "notice.nothingToUpdate": "Nada foi alterado. Digite uma nova senha ou edite a dica.",
  "notice.currentPasswordWrong": "A senha atual está incorreta.",
  "notice.passwordTooShort": "A senha deve ter pelo menos {min} caracteres.",
  "notice.passwordMismatch": "As novas senhas não coincidem.",
  "notice.folderAdded": "Pasta bloqueada: {path}",
  "notice.folderAddedUnlocked": "Pasta protegida: {path}. Esta sessão ainda está desbloqueada; use “Bloquear agora” para exigir sua senha imediatamente.",
  "notice.folderRemoved": "Removida das pastas bloqueadas: {path}",
  "notice.folderExists": "Essa pasta já está bloqueada.",
  "notice.folderCovered": "Essa pasta já está dentro de uma pasta bloqueada.",
  "notice.folderMissing": "Pasta não encontrada neste cofre.",
  "notice.folderRoot": "A raiz do cofre não pode ser bloqueada. Escolha uma subpasta.",

  "auth.title": "Desbloquear o Password Locker",
  "auth.desc": "Digite sua senha para visualizar e pesquisar notas bloqueadas nesta sessão.",
  "auth.placeholder": "Senha",
  "auth.hint": "Dica: {hint}",
  "auth.noHint": "Nenhuma dica definida.",
  "auth.wrong": "Senha incorreta. Tente novamente.",
  "auth.checking": "Verificando…",
  "auth.cancel": "Cancelar",
  "auth.unlock": "Desbloquear",

  "lockScreen.title": "Esta nota está bloqueada",
  "lockScreen.desc": "Desbloqueie o Password Locker para ver a nota.",
  "lockScreen.button": "Desbloquear",

  "search.tooltipUnlocked": "Desbloqueado: as notas bloqueadas são incluídas na pesquisa. Clique para bloquear.",
  "search.tooltipLocked": "Bloqueado: as notas bloqueadas ficam ocultas da pesquisa. Clique para desbloquear.",
  "search.tooltipNoLocks": "O Password Locker não está ativado. Clique para abrir as configurações.",

  "explorer.badgeLocked": "Pasta bloqueada. Clique para desbloquear.",
  "explorer.badgeUnlocked": "Desbloqueada nesta sessão.",

  "confirm.removeFolderTitle": "Remover a pasta bloqueada?",
  "confirm.removeFolderBody": "“{path}” não estará mais protegida por senha.",
  "confirm.removeFolderButton": "Remover pasta",

  "settings.status.heading": "Status",
  "settings.status.locked": "Bloqueado",
  "settings.status.unlocked": "Desbloqueado",
  "settings.status.inactive": "Inativo",
  "settings.status.lockedDesc": "Os arquivos das pastas protegidas exigem sua senha para abrir e para aparecer nos resultados da pesquisa.",
  "settings.status.unlockedDesc":
    "Desbloqueado nesta sessão. Será bloqueado novamente após o tempo de inatividade configurado ou quando você clicar em “Bloquear agora”.",
  "settings.status.noPasswordDesc": "Defina uma senha abaixo para ativar o Password Locker.",

  "settings.security.heading": "Importante",
  "settings.security.body":
    "Este plugin apenas restringe o acesso às pastas bloqueadas na interface do Obsidian. Os arquivos não são criptografados, renomeados nem movidos; qualquer pessoa com acesso à pasta do cofre no disco, outro aplicativo ou ferramenta de sincronização ainda pode lê-los. Não use como criptografia de verdade.",
  "settings.forgotPassword.title": "Esqueceu a senha?",
  "settings.forgotPassword.body": "Os arquivos não são criptografados: exclua data.json em .obsidian/plugins/obsidian-password-locker para remover o bloqueio.",
  "settings.lock.title": "As configurações estão bloqueadas",
  "settings.lock.desc": "Digite sua senha para alterar a senha, a dica, as pastas bloqueadas, o bloqueio automático ou o idioma.",


  "settings.password.headingSet": "Definir senha",
  "settings.password.headingChange": "Alterar senha",
  "settings.password.desc":
    "A senha é armazenada como um hash PBKDF2 com salt. Ela só protege este bloqueio de interface; não criptografa suas notas.",
  "settings.password.current": "Senha atual",
  "settings.password.currentPlaceholder": "Digite a senha atual",
  "settings.password.currentDesc": "Necessária para alterar a senha ou a dica.",
  "settings.password.new": "Nova senha",
  "settings.password.newPlaceholder": "Digite uma nova senha",
  "settings.password.newDesc": "Pelo menos {min} caracteres.",
  "settings.password.confirm": "Confirmar nova senha",
  "settings.password.confirmPlaceholder": "Repita a nova senha",
  "settings.password.hint": "Dica de senha",
  "settings.password.hintPlaceholder": "Opcional, exibida na tela de desbloqueio",
  "settings.password.hintDesc": "Armazenada em texto simples. Não coloque a própria senha aqui.",
  "settings.password.setButton": "Definir senha",
  "settings.password.updateButton": "Salvar alterações da senha",

  "settings.folders.heading": "Pastas bloqueadas",
  "settings.folders.desc": "Quando bloqueadas, abrir arquivos e subpastas dessas pastas exige sua senha. Pastas aninhadas são cobertas pela pasta pai.",
  "settings.folders.needPassword": "Defina uma senha primeiro e depois escolha as pastas para bloquear.",
  "settings.folders.add": "Adicionar uma pasta",
  "settings.folders.addDesc": "Escolha uma pasta para proteger.",
  "settings.folders.addButton": "Bloquear pasta",
  "settings.folders.removeButton": "Remover proteção por senha",
  "settings.folders.searchPlaceholder": "Pesquise ou digite o caminho de uma pasta",
  "settings.folders.noMatch": "Nenhuma pasta correspondente.",
  "settings.folders.empty": "Nenhuma pasta bloqueada ainda.",
  "settings.folders.noneAvailable": "Não há mais pastas disponíveis para bloquear.",
  "settings.folders.missing": "Pasta não encontrada no cofre",
  "settings.folders.removeAria": "Remover a proteção por senha de {path}",

  "settings.autolock.heading": "Bloqueio automático",
  "settings.autolock.name": "Bloquear após inatividade",
  "settings.autolock.desc":
    "Bloqueia automaticamente após esse tempo de inatividade. Qualquer clique, toque, rolagem ou tecla reinicia o temporizador.",
  "settings.autolock.never": "Nunca",
  "settings.autolock.minutes": "{count} min",

  "settings.language.heading": "Idioma",
  "settings.language.name": "Idioma da interface",
  "settings.language.desc": "Seguir o Obsidian ou escolher um idioma para este plugin.",
  "settings.language.auto": "Seguir o Obsidian",

};
