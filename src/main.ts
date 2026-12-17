import {
  Command,
  Notice,
  Plugin,
  TAbstractFile,
  TFolder,
  getLanguage,
  setIcon,
  setTooltip,
} from "obsidian";
import {
  addFolderToLockList,
  hasLockProtection as computeHasLockProtection,
  isPathUnderLockedFolder,
  isVaultLocked as computeVaultLocked,
  normalizeFolderList,
  normalizeFolderPath,
  shouldExcludeFromSearch as computeShouldExcludeFromSearch,
} from "./core";
import { createPasswordRecord, verifyPassword as verifyPasswordRecord } from "./crypto";
import {
  createTranslator,
  resolveLocale,
  type LanguagePreference,
  type Locale,
  type TranslationKey,
  type Translator,
} from "./i18n";
import {
  DEFAULT_SETTINGS,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  normalizeAutoLockMinutes,
  normalizeHint,
  normalizeSettings,
  type PasswordLockerSettings,
} from "./settings";
import { ExplorerController } from "./integrations/explorer";
import { LeafGuard } from "./integrations/leaves";
import { SearchController } from "./integrations/search";
import { SwitcherController } from "./integrations/switcher";
import { UnlockModal } from "./ui/modals";
import { PasswordLockerSettingTab } from "./ui/settings-tab";

export type AddLockedFolderResult = "added" | "exists" | "covered" | "root" | "missing";
export type ChangePasswordResult = "wrong" | "unchanged" | "password" | "hint" | "invalid";
export type LockReason = "manual" | "idle";

export default class PasswordLockerPlugin extends Plugin {
  settings: PasswordLockerSettings = { ...DEFAULT_SETTINGS, lockedFolders: [] };
  locale: Locale = "en";
  t: Translator = createTranslator("en");

  /** True only after a successful unlock in the current session. Never persisted. */
  unlocked = false;

  /**
   * Settings page lock. Fully independent from the note lock: unlocking the
   * notes never unlocks settings, and locking the notes never locks settings.
   * In-memory only; it is dropped when the settings page is left or the
   * plugin/workspace reloads.
   */
  private settingsUnlocked = false;

  private lastActivityAt = 0;
  private authModal: UnlockModal | null = null;
  private pendingUnlockActions: Array<() => void> = [];
  private ribbonEl: HTMLElement | null = null;
  private commandRefs: Array<{ command: Command; key: TranslationKey }> = [];
  private settingTab: PasswordLockerSettingTab | null = null;
  private readonly activityDocs = new WeakSet<Document>();
  private readonly onActivity = (): void => this.touchActivity();

  private explorer!: ExplorerController;
  private search!: SearchController;
  private leaves!: LeafGuard;
  private switcher!: SwitcherController;

  private loaded = false;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.refreshLocale();

    this.leaves = new LeafGuard(this);
    this.explorer = new ExplorerController(this);
    this.search = new SearchController(this);
    this.switcher = new SwitcherController(this);

    this.registerCommandsAndRibbon();
    this.settingTab = new PasswordLockerSettingTab(this);
    this.addSettingTab(this.settingTab);

    this.registerWorkspaceEvents();
    this.registerVaultEvents();
    this.attachActivityListeners(document);
    this.registerDomEvent(document, "visibilitychange", () => this.checkIdleLock());
    this.registerInterval(window.setInterval(() => this.checkIdleLock(), 1000));

    this.loaded = true;
    this.app.workspace.onLayoutReady(() => {
      if (!this.loaded) return;
      this.leaves.applyAll();
      this.explorer.sync();
      this.search.sync();
      this.search.rerunSearches();
      this.switcher.mount();
      this.switcher.patchEditorSuggests();
      this.attachPopoutListeners();
      this.updateRibbon();
    });
  }

  onunload(): void {
    this.loaded = false;
    this.settingsUnlocked = false;
    this.dismissAuthModal();
    this.search?.teardown();
    this.switcher?.teardown();
    this.explorer?.teardown();
    this.leaves?.teardown();
    this.commandRefs = [];
    this.ribbonEl = null;
    this.settingTab = null;
  }

  async onExternalSettingsChange(): Promise<void> {
    const raw: unknown = await this.loadData();
    this.settings = normalizeSettings(raw);
    this.refreshLocale();
    // Settings arriving from another device always start locked.
    this.unlocked = false;
    this.settingsUnlocked = false;
    this.lastActivityAt = 0;
    this.pendingUnlockActions = [];
    this.dismissAuthModal();
    this.leaves?.applyAll();
    this.explorer?.sync();
    this.search?.sync();
    this.search?.rerunSearches();
    this.updateRibbon();
    if (this.settingTab && this.settingTab.containerEl.isConnected) this.settingTab.display();
  }

  // -------------------------------------------------------------------------
  // State helpers
  // -------------------------------------------------------------------------

  hasLockProtection(): boolean {
    return computeHasLockProtection(this.settings);
  }

  isVaultLocked(): boolean {
    return computeVaultLocked(this.settings, this.unlocked);
  }

  /** True while a password exists and the settings page has not unlocked itself. */
  isSettingsLocked(): boolean {
    return this.settings.password !== null && !this.settingsUnlocked;
  }

  /**
   * Unlocks the settings page for this session. Deliberately does not touch
   * `unlocked`: settings access and note access are separate locks.
   */
  async unlockSettings(password: string): Promise<boolean> {
    const ok = await this.verifyPassword(password);
    if (ok) this.settingsUnlocked = true;
    return ok;
  }

  /** Re-locks the settings page. Called when the settings tab is left. */
  lockSettings(): void {
    this.settingsUnlocked = false;
  }

  shouldExcludeFromSearch(path: string): boolean {
    return computeShouldExcludeFromSearch(path, this.settings, this.unlocked);
  }

  async verifyPassword(password: string): Promise<boolean> {
    return verifyPasswordRecord(password, this.settings.password);
  }

  private async loadSettings(): Promise<void> {
    const raw: unknown = await this.loadData();
    this.settings = normalizeSettings(raw);
  }

  private async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  private detectObsidianLanguage(): string {
    try {
      const language = getLanguage();
      if (language) return language;
    } catch {
      // Fall through to alternative detection.
    }
    try {
      const stored = window.localStorage.getItem("language");
      if (stored) return stored;
    } catch {
      // localStorage can be unavailable in hardened webviews.
    }
    return typeof navigator !== "undefined" ? navigator.language : "en";
  }

  private refreshLocale(): void {
    this.locale = resolveLocale(this.settings.language, this.detectObsidianLanguage());
    this.t = createTranslator(this.locale);
  }

  async setLanguage(preference: LanguagePreference): Promise<void> {
    this.settings.language = preference;
    await this.saveSettings();
    this.refreshLocale();
    this.refreshVisibleLabels();
  }

  private refreshVisibleLabels(): void {
    this.updateRibbon();
    this.updateCommandNames();
    this.explorer?.sync();
    this.search?.sync();
    this.leaves?.applyAll();
    this.switcher?.refreshOpenSwitcher();
  }

  private applyAccessStateChange(): void {
    this.leaves?.applyAll();
    this.explorer?.sync();
    this.search?.sync();
    this.search?.rerunSearches();
    this.switcher?.refreshOpenSwitcher();
    this.updateRibbon();
  }

  // -------------------------------------------------------------------------
  // Commands, ribbon and settings entry points
  // -------------------------------------------------------------------------

  private registerCommandsAndRibbon(): void {
    this.ribbonEl = this.addRibbonIcon("lock", this.ribbonTooltip(), () => this.handleRibbonClick());
    this.ribbonEl.addClass("opl-ribbon");

    const lockCommand = this.addCommand({
      id: "lock-now",
      name: this.t("command.lock"),
      callback: () => void this.handleLockCommand(),
    });
    const unlockCommand = this.addCommand({
      id: "unlock",
      name: this.t("command.unlock"),
      callback: () => this.handleUnlockCommand(),
    });
    const settingsCommand = this.addCommand({
      id: "open-settings",
      name: this.t("command.openSettings"),
      callback: () => this.openSettings(),
    });

    this.commandRefs = [
      { command: lockCommand, key: "command.lock" },
      { command: unlockCommand, key: "command.unlock" },
      { command: settingsCommand, key: "command.openSettings" },
    ];
  }

  private updateCommandNames(): void {
    for (const { command, key } of this.commandRefs) {
      command.name = this.t(key);
    }
  }

  private ribbonTooltip(): string {
    if (!this.hasLockProtection()) return this.t("ribbon.inactive");
    return this.isVaultLocked() ? this.t("ribbon.locked") : this.t("ribbon.unlocked");
  }

  private updateRibbon(): void {
    const ribbonEl = this.ribbonEl;
    if (!ribbonEl) return;

    const protection = this.hasLockProtection();
    const locked = this.isVaultLocked();
    const icon = locked ? "lock" : protection ? "lock-open" : "lock";

    if (ribbonEl.dataset.oplIcon !== icon) {
      ribbonEl.replaceChildren();
      setIcon(ribbonEl, icon);
      ribbonEl.dataset.oplIcon = icon;
    }
    const tooltip = this.ribbonTooltip();
    if (ribbonEl.dataset.oplTip !== tooltip) {
      setTooltip(ribbonEl, tooltip);
      ribbonEl.dataset.oplTip = tooltip;
    }
  }

  private handleRibbonClick(): void {
    if (!this.hasLockProtection()) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }
    if (this.isVaultLocked()) {
      this.requestUnlock();
    } else {
      void this.lockVault("manual");
    }
  }

  private async handleLockCommand(): Promise<void> {
    if (!this.hasLockProtection()) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }
    if (!this.isVaultLocked()) await this.lockVault("manual");
  }

  private handleUnlockCommand(): void {
    if (!this.settings.password) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }
    if (!this.unlocked) this.requestUnlock();
  }

  openSettings(): void {
    const setting = (
      this.app as unknown as {
        setting?: { open?: () => void; openTabById?: (id: string) => void };
      }
    ).setting;
    try {
      setting?.open?.();
      setting?.openTabById?.(this.manifest.id);
    } catch (error) {
      console.warn("[Password Locker] Could not open the settings tab.", error);
      try {
        (this.app as unknown as { commands?: { executeCommandById?: (id: string) => boolean } }).commands?.executeCommandById?.(
          "app:open-settings",
        );
      } catch {
        // Best effort.
      }
    }
  }

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  private registerWorkspaceEvents(): void {
    this.registerEvent(
      this.app.workspace.on("file-open", () => {
        // Runs synchronously after a leaf starts opening a file. Hiding the leaf
        // immediately prevents a locked note from flashing on screen.
        this.leaves.applyAll();
        this.leaves.scheduleApply();
      }),
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => {
        this.leaves.applyAll();
        this.leaves.scheduleApply();
      }),
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        this.leaves.applyAll();
        this.explorer.schedule();
        this.search.sync();
        this.switcher.patchEditorSuggests();
      }),
    );
    // Folder right-click menu: quickly lock a folder from the file explorer.
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof TFolder)) return;
        const path = normalizeFolderPath(file.path);
        if (!path || isPathUnderLockedFolder(path, this.settings.lockedFolders)) return;
        menu.addItem((item) => {
          item
            .setTitle(this.t("menu.lockFolder"))
            .setIcon("lock")
            .onClick(() => {
              void this.lockFolderFromContextMenu(path);
            });
        });
      }),
    );
    this.registerEvent(
      this.app.workspace.on("window-open", (workspaceWindow) => {
        try {
          const doc = workspaceWindow?.doc;
          if (doc) {
            this.attachActivityListeners(doc);
            this.registerDomEvent(doc, "visibilitychange", () => this.checkIdleLock());
            this.switcher.watchDocument(doc);
          }
        } catch (error) {
          console.warn("[Password Locker] Could not attach listeners to the popout window.", error);
        }
        this.leaves.applyAll();
        this.leaves.scheduleApply();
      }),
    );
  }

  private attachPopoutListeners(): void {
    this.app.workspace.iterateAllLeaves((leaf) => {
      try {
        const doc = leaf.getContainer()?.doc;
        if (!doc) return;
        this.attachActivityListeners(doc);
        this.switcher.watchDocument(doc);
      } catch {
        // Leaves may not be attached to a container yet.
      }
    });
  }

  private attachActivityListeners(doc: Document): void {
    if (this.activityDocs.has(doc)) return;
    this.activityDocs.add(doc);
    const options: AddEventListenerOptions = { capture: true, passive: true };
    this.registerDomEvent(doc, "pointerdown", this.onActivity, options);
    this.registerDomEvent(doc, "keydown", this.onActivity, options);
    this.registerDomEvent(doc, "wheel", this.onActivity, options);
    this.registerDomEvent(doc, "touchstart", this.onActivity, options);
  }

  private registerVaultEvents(): void {
    this.registerEvent(
      this.app.vault.on("create", () => {
        this.explorer.schedule();
      }),
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        void this.handleDeletedFile(file);
      }),
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        void this.handleRenamedFile(file, oldPath);
      }),
    );
  }

  private async handleDeletedFile(file: TAbstractFile): Promise<void> {
    if (!(file instanceof TFolder)) {
      this.explorer.schedule();
      return;
    }

    const before = this.settings.lockedFolders;
    const after = before.filter((root) => root !== file.path && !root.startsWith(file.path + "/"));
    if (after.length === before.length) {
      this.explorer.schedule();
      return;
    }

    this.settings.lockedFolders = after;
    if (!this.hasLockProtection()) {
      this.unlocked = false;
      this.lastActivityAt = 0;
    }
    await this.saveSettings();
    this.applyAccessStateChange();
  }

  private async handleRenamedFile(file: TAbstractFile, oldPath: string): Promise<void> {
    if (file instanceof TFolder) {
      const before = this.settings.lockedFolders;
      const after = normalizeFolderList(
        before.map((root) => {
          if (root === oldPath) return file.path;
          if (root.startsWith(oldPath + "/")) return file.path + root.slice(oldPath.length);
          return root;
        }),
      );
      if (after.length !== before.length || after.some((root, index) => root !== before[index])) {
        this.settings.lockedFolders = after;
        await this.saveSettings();
        this.applyAccessStateChange();
        return;
      }
    }
    this.explorer.schedule();
    this.leaves.applyAll();
  }

  /**
   * Triggered by the "Lock folder" item in a folder's context menu. This is a
   * direct action, not a settings edit, so it works without unlocking the
   * settings page. Only a missing password redirects to settings.
   */
  private async lockFolderFromContextMenu(path: string): Promise<void> {
    if (!this.settings.password) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }

    const result = await this.addLockedFolder(path);
    if (result === "added") {
      new Notice(
        this.t(this.isVaultLocked() ? "notice.folderAdded" : "notice.folderAddedUnlocked", { path }),
      );
      if (this.settingTab?.containerEl.isConnected) this.settingTab.display();
      return;
    }

    const key: TranslationKey =
      result === "exists"
        ? "notice.folderExists"
        : result === "covered"
          ? "notice.folderCovered"
          : result === "root"
            ? "notice.folderRoot"
            : "notice.folderMissing";
    new Notice(this.t(key));
  }

  // -------------------------------------------------------------------------
  // Lock / unlock flow
  // -------------------------------------------------------------------------

  /**
   * Opens the unlock dialog. Additional callers while a dialog is already open
   * are queued and run after the same successful unlock.
   */
  requestUnlock(onSuccess?: () => void): void {
    if (!this.settings.password) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }

    if (this.unlocked) {
      this.runUnlockCallbacks(onSuccess ? [onSuccess] : []);
      return;
    }

    if (this.authModal) {
      if (onSuccess) this.pendingUnlockActions.push(onSuccess);
      this.authModal.focus();
      return;
    }

    if (onSuccess) this.pendingUnlockActions.push(onSuccess);

    const modal = new UnlockModal(this.app, this, () => {
      if (this.authModal === modal) this.authModal = null;
      this.unlocked = true;
      this.lastActivityAt = Date.now();
      const callbacks = this.pendingUnlockActions.splice(0);
      this.runUnlockCallbacks(callbacks);
      this.applyAccessStateChange();
    });
    this.authModal = modal;
    modal.onClosed = () => {
      if (this.authModal === modal) {
        this.authModal = null;
        this.pendingUnlockActions = [];
      }
    };
    modal.open();
  }

  private runUnlockCallbacks(callbacks: Array<() => void>): void {
    for (const callback of callbacks) {
      try {
        callback();
      } catch (error) {
        console.error("[Password Locker] Unlock callback failed.", error);
      }
    }
  }

  private dismissAuthModal(): void {
    const modal = this.authModal;
    this.authModal = null;
    this.pendingUnlockActions = [];
    try {
      modal?.close();
    } catch {
      // Modal may already be closed.
    }
  }

  async lockVault(reason: LockReason = "manual"): Promise<void> {
    if (!this.hasLockProtection()) {
      if (reason === "manual") new Notice(this.t("notice.notConfigured"));
      return;
    }

    const wasLocked = this.isVaultLocked();
    this.unlocked = false;
    this.lastActivityAt = 0;
    this.dismissAuthModal();
    this.switcher.closeEditorSuggestions();
    this.applyAccessStateChange();

    if (!wasLocked) {
      new Notice(this.t(reason === "idle" ? "notice.autoLocked" : "notice.locked"));
    }
  }

  /**
   * The lock button after the search box follows the single global state:
   * clicking it unlocks everything (password prompt) when locked, and locks
   * everything when unlocked.
   */
  handleSearchLockClick(): void {
    if (!this.hasLockProtection()) {
      new Notice(this.t("notice.notConfigured"));
      this.openSettings();
      return;
    }
    if (this.isVaultLocked()) {
      this.requestUnlock();
      return;
    }
    void this.lockVault("manual");
  }

  private touchActivity(): void {
    if (!this.unlocked || !this.hasLockProtection()) return;
    this.lastActivityAt = Date.now();
  }

  private checkIdleLock(): void {
    if (!this.unlocked || !this.hasLockProtection()) return;
    const minutes = this.settings.autoLockMinutes;
    if (minutes <= 0) return;
    if (this.lastActivityAt <= 0) {
      this.lastActivityAt = Date.now();
      return;
    }
    if (Date.now() - this.lastActivityAt >= minutes * 60_000) {
      void this.lockVault("idle");
    }
  }

  // -------------------------------------------------------------------------
  // Settings mutations (called by the settings tab)
  // -------------------------------------------------------------------------

  async setInitialPassword(password: string, hint: string): Promise<void> {
    if (this.settings.password) throw new Error("A password is already set.");
    if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
      throw new Error(`Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`);
    }

    this.settings.password = await createPasswordRecord(password);
    this.settings.passwordHint = normalizeHint(hint);
    this.unlocked = false;
    // The user just chose this password inside the settings page, so keep the
    // settings unlocked for the rest of this visit.
    this.settingsUnlocked = true;
    this.lastActivityAt = 0;
    await this.saveSettings();
    this.applyAccessStateChange();
  }

  async changePassword(
    currentPassword: string,
    newPassword: string | null,
    newHint: string,
  ): Promise<ChangePasswordResult> {
    const record = this.settings.password;
    if (!record) return "wrong";

    const verified = await verifyPasswordRecord(currentPassword, record);
    if (!verified) return "wrong";

    const normalizedHint = normalizeHint(newHint);
    const wantsNewPassword = typeof newPassword === "string" && newPassword.length > 0;

    if (wantsNewPassword) {
      if (newPassword.length < PASSWORD_MIN_LENGTH || newPassword.length > PASSWORD_MAX_LENGTH) return "invalid";
    } else if (normalizedHint === this.settings.passwordHint) {
      return "unchanged";
    }

    if (wantsNewPassword) {
      this.settings.password = await createPasswordRecord(newPassword);
    }
    this.settings.passwordHint = normalizedHint;
    this.lastActivityAt = Date.now();
    await this.saveSettings();
    this.applyAccessStateChange();
    return wantsNewPassword ? "password" : "hint";
  }

  async addLockedFolder(inputPath: string): Promise<AddLockedFolderResult> {
    if (!this.settings.password) return "missing";
    const normalized = normalizeFolderPath(inputPath);
    if (!normalized) return "root";
    if (!(this.app.vault.getAbstractFileByPath(normalized) instanceof TFolder)) return "missing";

    const { roots, result } = addFolderToLockList(this.settings.lockedFolders, normalized);
    if (result !== "added") return result === "exists" || result === "covered" ? result : "root";

    this.settings.lockedFolders = roots;
    await this.saveSettings();
    this.applyAccessStateChange();
    return "added";
  }

  async removeLockedFolder(path: string): Promise<void> {
    const normalized = normalizeFolderPath(path);
    if (!normalized) return;

    const next = this.settings.lockedFolders.filter((root) => root !== normalized);
    if (next.length === this.settings.lockedFolders.length) return;

    this.settings.lockedFolders = next;
    if (!this.hasLockProtection()) {
      this.unlocked = false;
      this.lastActivityAt = 0;
      this.dismissAuthModal();
    }
    await this.saveSettings();
    this.applyAccessStateChange();
  }

  async setAutoLockMinutes(minutes: number): Promise<void> {
    this.settings.autoLockMinutes = normalizeAutoLockMinutes(minutes);
    this.lastActivityAt = Date.now();
    await this.saveSettings();
  }
}
