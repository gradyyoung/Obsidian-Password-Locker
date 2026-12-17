# Password Locker

[English](README.md) | **简体中文**

![GitHub release](https://img.shields.io/github/v/release/gradyyoung/Obsidian-Password-Locker) ![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)

在 Obsidian 里给指定目录「上锁」：上锁后，受保护的文件需要输入密码才能访问，也不会出现在搜索结果、快速切换和 `[[` 链接补全中；解锁一次后所有功能同时恢复。

![已上锁的仓库：锁屏卡片、带锁图标的目录，以及标签页标题后的小锁](docs/screenshots/locked-vault.png)

> **隐私边界（重要）**
> 这是**纯界面层的锁**，**不会加密**笔记文件。文件仍以明文保存在磁盘上，任何能访问仓库目录的人、其他编辑器、同步工具，或者禁用插件后，仍然可以读取内容。它防的是「别人拿起你的 Obsidian 随手翻」，而不是磁盘级访问。需要真正的静态加密，请使用系统磁盘加密（FileVault / BitLocker / LUKS）或加密仓库工具。

## 功能

**只有一个全局锁定状态。** 目录、笔记、标签页和搜索全部跟随同一个状态：上锁时所有保护同时生效，解锁后所有功能同时恢复，没有任何单独的功能开关。

- **目录上锁** — 上锁的目录仍显示在文件列表中并带有锁图标，会被强制折叠；访问其中的文件和子目录需要输入密码。点击上锁的目录或笔记会先弹出解锁框。嵌套目录会随父目录一起受保护。
- **标签页与浮窗锁屏** — 只要全局处于上锁状态，已打开的受保护笔记会显示锁屏卡片「此笔记已上锁 / 解锁密码锁后即可查看笔记。/ 解锁」，标签页标题后也会出现一个小锁图标。原来的标签页仍保留在下面，解锁后恢复原内容和光标位置，不会丢失编辑状态。
- **目录右键菜单** — 在文件列表中右键任意未上锁的目录，选择「锁定目录」即可直接上锁。无需先解锁设置页；如果还没有设置密码，会给出提示并打开设置页。
- **全局搜索** — 搜索框右侧的锁形图标跟随全局锁定状态：上锁时显示闭锁图标，受保护笔记不会出现在搜索结果中（重新打开搜索面板或重新搜索也一样）；解锁后显示开锁图标，所有笔记都可以被搜索到。点击该图标时，上锁状态会弹出解锁框，解锁状态会立即上锁。
- **快速切换与 `[[` 链接补全** — 上锁时，受保护笔记及其别名/书签不会出现在快速切换和编辑器链接补全中；解锁后恢复。
- **设置页** — 打开「设置 → Password Locker」管理密码、提示语、上锁目录、空闲自动上锁时间和界面语言。**设置密码后即启用**（不必先添加上锁目录）。状态卡只展示当前状态「已上锁 / 已解锁 / 未启用」，不提供操作按钮。密码区标题在未设置时为「设置密码」，已设置时为「修改密码」；修改时必须填写当前密码和新密码（新密码必填，至少 3 位，占位提示「输入新密码」），保存时也会一并更新提示语。添加目录使用可搜索的输入框（输入即筛选，支持方向键和回车）。
- **设置页独立解锁** — 设置密码后，打开设置页会先显示「设置已锁定」卡片。密码、提示语、上锁目录、自动上锁和语言必须先在设置页内输入密码解锁后才能修改。这个解锁与笔记的全局锁定互不影响：全局解锁不会解锁设置页，全局上锁也不会锁住已解锁的设置页。离开设置页、重载或收到外部同步的设置后需要重新解锁。「重要说明」与忘记密码提示以相同样式的卡片放在页面最下方。
- **忘记密码** — 界面不提供重置入口。设置页最下方「重要说明」下面有一张同款卡片：由于文件本身没有加密，删除 `<vault>/.obsidian/plugins/password-locker/data.json` 后重载 Obsidian，即可清除密码、提示语和上锁目录（笔记文件不受影响）。
- **空闲自动上锁** — 可选 1、5、15、30、60 分钟或关闭。任何点击、触摸、滚动或按键都会重置计时；窗口失去焦点或锁屏时也会检查。
- **十种语言** — English、简体中文、繁體中文、日本語、한국어、Deutsch、Français、Español、Português (Brasil)、Русский；默认跟随 Obsidian 的语言。
- **桌面端与移动端** — 纯 DOM/CSS 加主题变量实现，适配手机窄屏和触摸操作。

## 截图

### 解锁弹窗

![带密码输入框和提示语的解锁弹窗](docs/screenshots/unlock-modal.png)

### 搜索过滤

搜索框右侧的锁图标跟随唯一的全局状态：上锁时受保护笔记不会出现在结果中，解锁后才会出现。

| 已上锁 — 受保护笔记不在结果中 | 已解锁 — 所有笔记都可搜索 |
| --- | --- |
| ![上锁时的搜索：闭锁图标，受保护笔记被排除](docs/screenshots/search-locked.png) | ![解锁后的搜索：开锁图标，结果中包含受保护笔记](docs/screenshots/search-unlocked.png) |

### 设置页

设置页有自己的独立解锁，与全局锁定互不影响。

| 设置页已锁定 | 设置页已解锁 |
| --- | --- |
| ![设置页显示设置已锁定卡片、重要说明和忘记密码卡片](docs/screenshots/settings-locked.png) | ![解锁后的设置页：状态卡、密码区、上锁目录、自动上锁、语言和说明卡片](docs/screenshots/settings-unlocked.png) |

### 已解锁的仓库

![解锁后的仓库：受保护目录的锁图标已打开，笔记可正常阅读](docs/screenshots/unlocked-vault.png)

## 安装

需要 Obsidian **1.13.0** 或更高版本。

### 从 GitHub Releases 安装

1. 从 [最新版本](https://github.com/gradyyoung/Obsidian-Password-Locker/releases/latest) 下载 `main.js`、`manifest.json`、`styles.css`；
2. 复制到 `<vault>/.obsidian/plugins/password-locker/`；
3. 在「设置 → 第三方插件」中启用 **Password Locker**，或在 `<vault>/.obsidian/community-plugins.json` 中加入 `"password-locker"`；
4. 重载 Obsidian。

### 从源码构建

```bash
npm install
npm run build
```

把生成的 `main.js`、`manifest.json`、`styles.css` 复制到 `<vault>/.obsidian/plugins/password-locker/` 并启用插件即可。

## 使用

1. 打开「设置 → Password Locker」，设置密码（至少 3 位）和可选的提示语。设好密码即启用密码锁。
2. 在「上锁目录」的搜索框里输入目录名筛选，选中或直接回车，再点「上锁目录」。管理目录只需要设置页处于解锁状态，不需要全局解锁；如果当前全局已解锁，请点击锁图标立即上锁（或等待自动上锁），这样受保护文件才会要求输入密码。
3. 点击左侧丝带锁图标、执行命令 **Lock locked folders now**，或等待空闲自动上锁。
4. 解锁：点击丝带图标、上锁目录或笔记、锁屏卡片按钮，或搜索框右侧的闭锁图标，然后输入密码。
5. 解锁后所有功能同时恢复：目录展开、笔记可读、搜索和快速切换包含所有笔记；再次上锁（丝带图标、搜索框开锁图标、命令或空闲超时）后全部同时锁定。
6. 也可以在文件列表中右键任意未上锁的目录 →「锁定目录」直接上锁；只有尚未设置密码时会提示并打开设置页。

### 命令

| 命令 | 说明 |
| --- | --- |
| Lock locked folders now | 立即上锁 |
| Unlock Password Locker | 解锁 |
| Open Password Locker settings | 打开插件设置页 |

## 数据存放

插件配置保存在 `<vault>/.obsidian/plugins/password-locker/data.json`：

- `password`：PBKDF2-HMAC-SHA256（210,000 次迭代、16 字节随机盐、32 字节派生密钥），**不保存明文密码**；
- `passwordHint`：明文提示语（请不要直接填写密码本身）；
- `lockedFolders`：受保护目录的规范化路径；
- `autoLockMinutes`、`language`。

解锁状态只保存在内存中，不会写入磁盘；重载 Obsidian 后默认回到上锁状态。

## 已知限制

- 依赖 Obsidian 内部实现（文件列表 `fileItems`、搜索面板 `addResult`、快速切换 `getSuggestions` 等），已做特征检测和降级处理；Obsidian 大版本更新后可能需要适配。
- 锁定是界面层行为：其他程序、命令行或同步工具仍然可以读取文件。
- 图谱、反向链接、大纲等面板未做过滤。

## 开发

```bash
npm install
npm run dev        # esbuild watch
npm run typecheck  # tsc --noEmit
npm run lint       # 使用 eslint-plugin-obsidianmd 检查
npm test           # vitest（核心逻辑、密码学、设置规范化、i18n 完整性）
npm run build      # typecheck + 生产构建
npm run check      # typecheck + 测试 + lint + 构建
```

目录结构：

```
src/
  main.ts             插件入口与状态机
  core.ts             路径规范化、目录匹配、锁定/搜索判定
  crypto.ts           PBKDF2 派生与校验（WebCrypto + 纯 JS 回退）
  settings.ts         设置结构与规范化
  i18n/               10 种语言词典与解析
  ui/                 解锁/确认弹窗、设置页
  integrations/       文件列表、标签页锁屏、搜索框按钮、快速切换与链接补全
tests/                vitest 单元测试
.github/workflows/    CI 与发布自动化
styles.css            全部样式（基于主题变量）
docs/screenshots/     README 截图
```

## 许可证

[MIT](LICENSE) © [GradyYoung](https://github.com/gradyyoung)
