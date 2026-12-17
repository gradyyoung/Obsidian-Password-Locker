import { Notice, PluginSettingTab, Setting, TFolder, setIcon, setTooltip } from "obsidian";
import type { SettingDefinitionItem, SettingDefinitionRender } from "obsidian";
import type PasswordLockerPlugin from "../main";
import {
  AUTO_LOCK_OPTIONS,
  HINT_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  normalizeHint,
} from "../settings";
import {
  filterFolderSuggestions,
  hasLockProtection,
  isPathUnderLockedFolder,
  isVaultLocked,
  normalizeFolderPath,
} from "../core";
import { LOCALES, isLanguagePreference, type TranslationKey } from "../i18n";
import { ConfirmModal } from "./modals";

interface TextFieldOptions {
  name: string;
  desc?: string;
  placeholder: string;
  value?: string;
  type: "password" | "text";
  autocomplete: string;
  maxLength: number;
  onInput: (value: string, input: HTMLInputElement) => void;
  onEnter?: () => void;
}

export class PasswordLockerSettingTab extends PluginSettingTab {
  private readonly locker: PasswordLockerPlugin;

  constructor(plugin: PasswordLockerPlugin) {
    super(plugin.app, plugin);
    this.locker = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    this.containerEl.addClass("opl-settings");
    const t = this.locker.t;
    const hasPassword = this.locker.settings.password !== null;

    // Every setting below is editable only after the settings page has been
    // unlocked on its own. This is independent from the note lock.
    if (this.locker.isSettingsLocked()) {
      // The settings lock card replaces the global status card here so the
      // locked state is not shown twice; it sits at the very top of the page.
      return [
        this.createRenderItem(t("settings.lock.title"), t("settings.lock.desc"), (containerEl) => {
          this.renderSettingsLock(containerEl);
        }),
        ...this.footerDefinitions(hasPassword),
      ];
    }

    const settings = this.locker.settings;
    const enabled = hasLockProtection(settings);
    const locked = isVaultLocked(settings, this.locker.unlocked);
    const titleKey: TranslationKey = locked
      ? "settings.status.locked"
      : enabled
        ? "settings.status.unlocked"
        : "settings.status.inactive";
    const descKey: TranslationKey = locked
      ? "settings.status.lockedDesc"
      : enabled
        ? "settings.status.unlockedDesc"
        : "settings.status.noPasswordDesc";
    const passwordHeading = hasPassword
      ? t("settings.password.headingChange")
      : t("settings.password.headingSet");

    return [
      this.createRenderItem(t(titleKey), t(descKey), (containerEl) => {
        this.renderStatus(containerEl);
      }),
      this.createRenderItem(passwordHeading, t("settings.password.desc"), (containerEl) => {
        this.renderPasswordSection(containerEl);
      }),
      this.createRenderItem(t("settings.folders.heading"), t("settings.folders.desc"), (containerEl) => {
        this.renderFoldersSection(containerEl);
      }),
      this.createRenderItem(t("settings.autolock.heading"), undefined, (containerEl) => {
        this.renderAutoLockSection(containerEl);
      }),
      this.createRenderItem(t("settings.language.heading"), undefined, (containerEl) => {
        this.renderLanguageSection(containerEl);
      }),
      ...this.footerDefinitions(hasPassword),
    ];
  }

  private createRenderItem(
    name: string,
    desc: string | undefined,
    renderSection: (containerEl: HTMLElement) => void,
  ): SettingDefinitionRender {
    return {
      name,
      desc,
      render: (setting) => {
        const containerEl = setting.settingEl;
        containerEl.empty();
        containerEl.addClass("opl-settings-section");
        renderSection(containerEl);
      },
    };
  }

  private dataFilePath(): string {
    return `${this.app.vault.configDir}/plugins/${this.locker.manifest.id}/data.json`;
  }

  /** Security notice sits at the very bottom, with the password recovery card under it. */
  private footerDefinitions(hasPassword: boolean): SettingDefinitionItem[] {
    const t = this.locker.t;
    const items: SettingDefinitionItem[] = [
      this.createRenderItem(t("settings.security.heading"), t("settings.security.body"), (containerEl) => {
        this.renderSecurityNotice(containerEl);
      }),
    ];
    if (hasPassword) {
      items.push(
        this.createRenderItem(
          t("settings.forgotPassword.title"),
          t("settings.forgotPassword.body", { path: this.dataFilePath() }),
          (containerEl) => {
            this.renderNoticeCard(containerEl, {
              tone: "info",
              icon: "info",
              title: t("settings.forgotPassword.title"),
              text: t("settings.forgotPassword.body", { path: this.dataFilePath() }),
            });
          },
        ),
      );
    }
    return items;
  }

  /** Leaving the settings page re-locks the settings-specific unlock. */
  hide(): void {
    this.locker.lockSettings();
    // The settings modal renders from the cached definitions, so rebuild them
    // here. Otherwise reopening the tab would still show the unlocked layout.
    this.settingItems = this.getSettingDefinitions();
  }

  private addHeading(containerEl: HTMLElement, text: string): void {
    new Setting(containerEl).setName(text).setHeading();
  }

  private addSectionDescription(containerEl: HTMLElement, text: string): void {
    containerEl.createEl("p", { cls: "opl-section-desc", text });
  }

  private addCallout(containerEl: HTMLElement, tone: "info" | "warning" | "danger", text: string): HTMLElement {
    const callout = containerEl.createDiv({ cls: `opl-callout is-${tone}` });
    const iconEl = callout.createSpan({ cls: "opl-callout-icon" });
    setIcon(iconEl, tone === "info" ? "info" : "alert-triangle");
    callout.createSpan({ cls: "opl-callout-text", text });
    return callout;
  }

  private renderStatus(containerEl: HTMLElement): void {
    const t = this.locker.t;
    const settings = this.locker.settings;
    const enabled = hasLockProtection(settings);
    const locked = isVaultLocked(settings, this.locker.unlocked);

    const state = locked ? "locked" : enabled ? "unlocked" : "inactive";
    const titleKey: TranslationKey = locked
      ? "settings.status.locked"
      : enabled
        ? "settings.status.unlocked"
        : "settings.status.inactive";
    const descKey: TranslationKey = locked
      ? "settings.status.lockedDesc"
      : enabled
        ? "settings.status.unlockedDesc"
        : "settings.status.noPasswordDesc";

    const card = containerEl.createDiv({ cls: `opl-status-card is-${state}` });
    const iconEl = card.createDiv({ cls: "opl-status-icon" });
    setIcon(iconEl, locked ? "lock" : enabled ? "lock-open" : "shield");

    const body = card.createDiv({ cls: "opl-status-body" });
    body.createDiv({ cls: "opl-status-title", text: t(titleKey) });
    body.createDiv({ cls: "opl-status-desc", text: t(descKey) });
  }

  private renderNoticeCard(
    containerEl: HTMLElement,
    options: { tone: "info" | "warning"; icon: string; title: string; text: string; cls?: string },
  ): void {
    const cls = `opl-callout is-${options.tone}${options.cls ? ` ${options.cls}` : ""}`;
    const callout = containerEl.createDiv({ cls });
    const iconEl = callout.createSpan({ cls: "opl-callout-icon" });
    setIcon(iconEl, options.icon);
    const content = callout.createDiv({ cls: "opl-callout-content" });
    content.createDiv({ cls: "opl-callout-title", text: options.title });
    content.createDiv({ cls: "opl-callout-text", text: options.text });
  }

  private renderSecurityNotice(containerEl: HTMLElement): void {
    const t = this.locker.t;
    this.renderNoticeCard(containerEl, {
      tone: "warning",
      icon: "alert-triangle",
      title: t("settings.security.heading"),
      text: t("settings.security.body"),
      cls: "opl-security-callout",
    });
  }

  /**
   * Shown instead of the editable sections while the settings page itself is
   * locked. Unlocking here never unlocks notes (and vice versa).
   */
  private renderSettingsLock(containerEl: HTMLElement): void {
    const t = this.locker.t;
    const hintText = this.locker.settings.passwordHint
      ? t("auth.hint", { hint: this.locker.settings.passwordHint })
      : t("auth.noHint");

    const card = containerEl.createDiv({ cls: "opl-status-card is-locked opl-settings-lock" });
    const iconEl = card.createDiv({ cls: "opl-status-icon" });
    setIcon(iconEl, "lock");

    const body = card.createDiv({ cls: "opl-settings-lock-body" });
    body.createDiv({ cls: "opl-status-title", text: t("settings.lock.title") });
    body.createDiv({ cls: "opl-status-desc", text: t("settings.lock.desc") });
    body.createDiv({ cls: "opl-settings-lock-hint", text: hintText });

    const form = card.createDiv({ cls: "opl-settings-lock-form" });
    const input = form.createEl("input", {
      cls: "opl-settings-lock-input",
      attr: {
        type: "password",
        placeholder: t("auth.placeholder"),
        autocomplete: "current-password",
        "aria-label": t("auth.placeholder"),
        spellcheck: "false",
      },
    });
    const button = form.createEl("button", {
      cls: "opl-btn mod-cta",
      text: t("auth.unlock"),
      attr: { type: "button" },
    });
    const errorEl = card.createDiv({ cls: "opl-settings-lock-error" });
    errorEl.setAttribute("role", "alert");

    let busy = false;
    const attempt = async (): Promise<void> => {
      if (busy) return;
      if (input.value.length === 0) {
        errorEl.textContent = t("auth.wrong");
        input.focus();
        return;
      }
      busy = true;
      button.disabled = true;
      errorEl.textContent = t("auth.checking");
      try {
        const ok = await this.locker.unlockSettings(input.value);
        if (!ok) {
          errorEl.textContent = t("auth.wrong");
          input.select();
          input.focus();
          return;
        }
        errorEl.textContent = "";
        this.update();
      } finally {
        busy = false;
        button.disabled = false;
      }
    };

    button.addEventListener("click", () => void attempt());
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        void attempt();
      }
    });
  }

  private addTextField(containerEl: HTMLElement, options: TextFieldOptions): HTMLInputElement {
    let inputEl: HTMLInputElement | null = null;
    const setting = new Setting(containerEl).setName(options.name);
    if (options.desc) setting.setDesc(options.desc);
    setting.settingEl.addClass("opl-input-setting");
    setting.addText((text) => {
      inputEl = text.inputEl;
      inputEl.type = options.type;
      inputEl.setAttribute("autocomplete", options.autocomplete);
      inputEl.setAttribute("autocapitalize", "off");
      inputEl.setAttribute("spellcheck", "false");
      inputEl.setAttribute("maxlength", String(options.maxLength));
      text.setPlaceholder(options.placeholder);
      if (options.value) text.setValue(options.value);
      text.onChange((value) => {
        if (inputEl) options.onInput(value, inputEl);
      });
      inputEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          options.onEnter?.();
        }
      });
    });
    if (!inputEl) throw new Error("Failed to create input field");
    return inputEl;
  }

  private renderPasswordSection(containerEl: HTMLElement): void {
    const t = this.locker.t;
    const settings = this.locker.settings;
    const hasPassword = settings.password !== null;

    this.addHeading(
      containerEl,
      hasPassword ? t("settings.password.headingChange") : t("settings.password.headingSet"),
    );
    this.addSectionDescription(containerEl, t("settings.password.desc"));

    let currentValue = "";
    let newValue = "";
    let confirmValue = "";
    let hintValue = settings.passwordHint;
    let currentInput: HTMLInputElement | null = null;
    let newInput: HTMLInputElement | null = null;
    let confirmInput: HTMLInputElement | null = null;
    let busy = false;
    let submitButton: HTMLButtonElement | null = null;

    const focusField = (input: HTMLInputElement | null) => {
      input?.focus();
      input?.select?.();
    };

    const submit = async (): Promise<void> => {
      if (busy) return;
      const notice = (message: string) => new Notice(message);
      const hint = normalizeHint(hintValue);

      if (!hasPassword) {
        if (newValue.length < PASSWORD_MIN_LENGTH) {
          notice(t("notice.passwordTooShort", { min: PASSWORD_MIN_LENGTH }));
          focusField(newInput);
          return;
        }
        if (newValue !== confirmValue) {
          notice(t("notice.passwordMismatch"));
          focusField(confirmInput);
          return;
        }
        busy = true;
        if (submitButton) submitButton.disabled = true;
        try {
          await this.locker.setInitialPassword(newValue, hint);
          notice(t("notice.passwordSet"));
          this.update();
        } finally {
          busy = false;
          if (submitButton) submitButton.disabled = false;
        }
        return;
      }

      if (currentValue.length === 0) {
        notice(t("notice.currentPasswordWrong"));
        focusField(currentInput);
        return;
      }
      if (newValue.length < PASSWORD_MIN_LENGTH) {
        notice(t("notice.passwordTooShort", { min: PASSWORD_MIN_LENGTH }));
        focusField(newInput);
        return;
      }
      if (newValue !== confirmValue) {
        notice(t("notice.passwordMismatch"));
        focusField(confirmInput);
        return;
      }

      busy = true;
      if (submitButton) submitButton.disabled = true;
      try {
        const result = await this.locker.changePassword(currentValue, newValue, hint);
        if (result === "wrong") {
          notice(t("notice.currentPasswordWrong"));
          focusField(currentInput);
        } else if (result === "unchanged") {
          notice(t("notice.nothingToUpdate"));
        } else if (result === "password") {
          notice(t("notice.passwordChanged"));
          this.update();
        } else if (result === "invalid") {
          notice(t("notice.passwordTooShort", { min: PASSWORD_MIN_LENGTH }));
          focusField(newInput);
        } else {
          notice(t("notice.hintUpdated"));
          this.update();
        }
      } finally {
        busy = false;
        if (submitButton) submitButton.disabled = false;
      }
    };

    const onEnter = () => void submit();

    if (hasPassword) {
      currentInput = this.addTextField(containerEl, {
        name: t("settings.password.current"),
        desc: t("settings.password.currentDesc"),
        placeholder: t("settings.password.currentPlaceholder"),
        type: "password",
        autocomplete: "current-password",
        maxLength: PASSWORD_MAX_LENGTH,
        onInput: (value) => {
          currentValue = value;
        },
        onEnter,
      });
    }

    newInput = this.addTextField(containerEl, {
      name: t("settings.password.new"),
      desc: t("settings.password.newDesc", { min: PASSWORD_MIN_LENGTH }),
      placeholder: t("settings.password.newPlaceholder"),
      type: "password",
      autocomplete: "new-password",
      maxLength: PASSWORD_MAX_LENGTH,
      onInput: (value) => {
        newValue = value;
      },
      onEnter,
    });

    confirmInput = this.addTextField(containerEl, {
      name: t("settings.password.confirm"),
      placeholder: t("settings.password.confirmPlaceholder"),
      type: "password",
      autocomplete: "new-password",
      maxLength: PASSWORD_MAX_LENGTH,
      onInput: (value) => {
        confirmValue = value;
      },
      onEnter,
    });

    this.addTextField(containerEl, {
      name: t("settings.password.hint"),
      desc: t("settings.password.hintDesc"),
      placeholder: t("settings.password.hintPlaceholder"),
      value: settings.passwordHint,
      type: "text",
      autocomplete: "off",
      maxLength: HINT_MAX_LENGTH,
      onInput: (value) => {
        hintValue = value;
      },
      onEnter,
    });

    const actionSetting = new Setting(containerEl);
    actionSetting.settingEl.addClass("opl-action-setting");
    actionSetting.addButton((button) => {
      submitButton = button.buttonEl;
      button
        .setButtonText(hasPassword ? t("settings.password.updateButton") : t("settings.password.setButton"))
        .setCta()
        .onClick(() => void submit());
    });
  }

  private getAvailableFolders(): string[] {
    const folders = this.app.vault
      .getAllLoadedFiles()
      .filter((file): file is TFolder => file instanceof TFolder && file.path !== "/" && file.path !== "")
      .map((folder) => folder.path);
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    folders.sort((a, b) => collator.compare(a, b));
    const roots = this.locker.settings.lockedFolders;
    return folders.filter((path) => !isPathUnderLockedFolder(path, roots));
  }

  private renderFoldersSection(containerEl: HTMLElement): void {
    const t = this.locker.t;
    const settings = this.locker.settings;
    const hasPassword = settings.password !== null;
    const folders = settings.lockedFolders;

    this.addHeading(containerEl, t("settings.folders.heading"));
    this.addSectionDescription(containerEl, t("settings.folders.desc"));

    if (!hasPassword) {
      this.addCallout(containerEl, "info", t("settings.folders.needPassword"));
      return;
    }

    // Folder management depends only on the settings unlock (the caller only
    // renders this section once settings are unlocked), never on the note lock.
    const available = this.getAvailableFolders();
    if (available.length > 0) {
      this.renderFolderPicker(containerEl, available);
    } else {
      this.addCallout(containerEl, "info", t("settings.folders.noneAvailable"));
    }

    if (folders.length === 0) {
      containerEl.createDiv({ cls: "opl-empty-state", text: t("settings.folders.empty") });
      return;
    }

    const list = containerEl.createDiv({ cls: "opl-folder-list" });
    for (const path of folders) {
      const row = list.createDiv({ cls: "opl-folder-row" });
      const iconEl = row.createSpan({ cls: "opl-folder-icon" });
      setIcon(iconEl, "folder");

      const info = row.createDiv({ cls: "opl-folder-info" });
      info.createDiv({ cls: "opl-folder-path", text: path });
      if (!(this.app.vault.getAbstractFileByPath(path) instanceof TFolder)) {
        info.createDiv({ cls: "opl-folder-missing", text: t("settings.folders.missing") });
      }

      const removeBtn = row.createEl("button", {
        cls: "opl-btn opl-btn-ghost opl-remove-folder",
        attr: { type: "button" },
      });
      const removeIcon = removeBtn.createSpan({ cls: "opl-btn-icon" });
      setIcon(removeIcon, "trash-2");
      removeBtn.createSpan({ text: t("settings.folders.removeButton") });
      setTooltip(removeBtn, t("settings.folders.removeAria", { path }));
      removeBtn.addEventListener("click", () => {
        new ConfirmModal(this.app, {
          title: t("confirm.removeFolderTitle"),
          body: t("confirm.removeFolderBody", { path }),
          confirmLabel: t("confirm.removeFolderButton"),
          cancelLabel: t("common.cancel"),
          danger: true,
          onConfirm: async () => {
            await this.locker.removeLockedFolder(path);
            new Notice(t("notice.folderRemoved", { path }));
            this.update();
          },
        }).open();
      });
    }
  }

  /** Searchable folder input with an autocomplete list, plus the lock button. */
  private renderFolderPicker(containerEl: HTMLElement, available: string[]): void {
    const t = this.locker.t;
    let query = "";
    let matches: string[] = [];
    let highlighted = -1;
    let open = false;
    let busy = false;

    const setting = new Setting(containerEl)
      .setName(t("settings.folders.add"))
      .setDesc(t("settings.folders.addDesc"));
    setting.settingEl.addClass("opl-folder-add-setting");
    const control = setting.controlEl;
    control.addClass("opl-folder-add-control");

    const combo = control.createDiv({ cls: "opl-folder-combo" });
    const input = combo.createEl("input", {
      cls: "opl-folder-search",
      type: "text",
      attr: {
        placeholder: t("settings.folders.searchPlaceholder"),
        autocomplete: "off",
        autocapitalize: "off",
        spellcheck: "false",
        maxlength: "512",
        enterkeyhint: "done",
        role: "combobox",
        "aria-expanded": "false",
        "aria-autocomplete": "list",
        "aria-label": t("settings.folders.add"),
      },
    });
    const listEl = combo.createDiv({ cls: "opl-folder-suggestions" });
    listEl.setAttribute("role", "listbox");

    const button = control.createEl("button", {
      cls: "opl-btn mod-cta opl-folder-add-button",
      text: t("settings.folders.addButton"),
      attr: { type: "button" },
    });

    const updateHighlight = () => {
      const items = Array.from(listEl.children) as HTMLElement[];
      items.forEach((el, index) => {
        const active = index === highlighted;
        el.toggleClass("is-active", active);
        el.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (highlighted >= 0) items[highlighted]?.scrollIntoView({ block: "nearest" });
    };

    const closeList = () => {
      open = false;
      highlighted = -1;
      listEl.removeClass("is-open");
      input.setAttribute("aria-expanded", "false");
    };

    const renderList = () => {
      matches = filterFolderSuggestions(available, query);
      if (highlighted >= matches.length) highlighted = matches.length - 1;
      listEl.empty();
      if (matches.length === 0) {
        listEl.createDiv({ cls: "opl-folder-no-match", text: t("settings.folders.noMatch") });
      } else {
        for (const path of matches) {
          const item = listEl.createDiv({
            cls: "opl-folder-suggestion",
            attr: { role: "option", "aria-selected": "false" },
          });
          const iconEl = item.createSpan({ cls: "opl-folder-suggestion-icon" });
          setIcon(iconEl, "folder");
          item.createSpan({ cls: "opl-folder-suggestion-path", text: path });
          item.addEventListener("mousedown", (event) => event.preventDefault());
          item.addEventListener("click", () => {
            input.value = path;
            query = path;
            highlighted = -1;
            closeList();
            button.focus();
          });
        }
      }
      updateHighlight();
    };

    const openList = () => {
      open = true;
      listEl.addClass("is-open");
      input.setAttribute("aria-expanded", "true");
      renderList();
    };

    const submit = async (): Promise<void> => {
      if (busy) return;
      const target = input.value.trim();
      if (!target) {
        openList();
        input.focus();
        return;
      }
      busy = true;
      button.disabled = true;
      const normalized = normalizeFolderPath(target) ?? target;
      const lockedNow = this.locker.isVaultLocked();
      try {
        const result = await this.locker.addLockedFolder(target);
        if (result === "added") {
          new Notice(
            t(lockedNow ? "notice.folderAdded" : "notice.folderAddedUnlocked", { path: normalized }),
          );
        } else {
          const key: TranslationKey =
            result === "exists"
              ? "notice.folderExists"
              : result === "covered"
                ? "notice.folderCovered"
                : result === "root"
                  ? "notice.folderRoot"
                  : "notice.folderMissing";
          new Notice(t(key));
        }
        this.update();
      } finally {
        busy = false;
        button.disabled = false;
      }
    };

    input.addEventListener("focus", () => {
      if (!open) openList();
    });
    input.addEventListener("input", () => {
      query = input.value;
      // Pre-highlight the best match so typing + Enter locks it right away.
      highlighted = 0;
      openList();
    });
    input.addEventListener("blur", () => {
      window.setTimeout(() => {
        if (!input.isConnected) return;
        if (combo.contains(document.activeElement)) return;
        closeList();
      }, 150);
    });
    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) openList();
        if (matches.length === 0) return;
        if (event.key === "ArrowDown") {
          highlighted = (highlighted + 1) % matches.length;
        } else {
          highlighted = highlighted <= 0 ? matches.length - 1 : highlighted - 1;
        }
        updateHighlight();
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        if (open && highlighted >= 0 && matches[highlighted]) {
          input.value = matches[highlighted];
          query = matches[highlighted];
          closeList();
        }
        void submit();
        return;
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        closeList();
      }
    });
    button.addEventListener("click", () => void submit());
  }

  private renderAutoLockSection(containerEl: HTMLElement): void {
    const t = this.locker.t;
    this.addHeading(containerEl, t("settings.autolock.heading"));

    new Setting(containerEl)
      .setName(t("settings.autolock.name"))
      .setDesc(t("settings.autolock.desc"))
      .addDropdown((dropdown) => {
        for (const minutes of AUTO_LOCK_OPTIONS) {
          dropdown.addOption(
            String(minutes),
            minutes === 0 ? t("settings.autolock.never") : t("settings.autolock.minutes", { count: minutes }),
          );
        }
        dropdown.setValue(String(this.locker.settings.autoLockMinutes));
        dropdown.onChange(async (value) => {
          const minutes = Number(value);
          await this.locker.setAutoLockMinutes(minutes);
        });
      });
  }

  private renderLanguageSection(containerEl: HTMLElement): void {
    const t = this.locker.t;
    this.addHeading(containerEl, t("settings.language.heading"));

    new Setting(containerEl)
      .setName(t("settings.language.name"))
      .setDesc(t("settings.language.desc"))
      .addDropdown((dropdown) => {
        dropdown.addOption("auto", t("settings.language.auto"));
        for (const locale of LOCALES) dropdown.addOption(locale.code, locale.label);
        dropdown.setValue(this.locker.settings.language);
        dropdown.onChange(async (value) => {
          if (!isLanguagePreference(value)) return;
          await this.locker.setLanguage(value);
          this.update();
        });
      });
  }
}
