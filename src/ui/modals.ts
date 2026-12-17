import { App, Modal, setIcon } from "obsidian";
import type PasswordLockerPlugin from "../main";

export class UnlockModal extends Modal {
  onClosed?: () => void;

  private readonly plugin: PasswordLockerPlugin;
  private readonly onSuccess: () => void;

  private inputEl: HTMLInputElement | null = null;
  private submitEl: HTMLButtonElement | null = null;
  private errorEl: HTMLElement | null = null;
  private busy = false;
  private opened = false;

  constructor(app: App, plugin: PasswordLockerPlugin, onSuccess: () => void) {
    super(app);
    this.plugin = plugin;
    this.onSuccess = onSuccess;
  }

  onOpen(): void {
    this.opened = true;
    const t = this.plugin.t;
    const { contentEl, titleEl, modalEl } = this;
    modalEl.addClass("opl-modal", "opl-unlock-modal");
    titleEl.setText(t("auth.title"));
    contentEl.empty();

    contentEl.createEl("p", { cls: "opl-modal-desc", text: t("auth.desc") });

    const hint = this.plugin.settings.passwordHint;
    const hintEl = contentEl.createDiv({ cls: "opl-hint" });
    const hintIcon = hintEl.createSpan({ cls: "opl-hint-icon" });
    setIcon(hintIcon, "lightbulb");
    hintEl.createSpan({
      cls: hint ? "opl-hint-text" : "opl-hint-text is-empty",
      text: hint ? t("auth.hint", { hint }) : t("auth.noHint"),
    });

    const form = contentEl.createEl("form", { cls: "opl-form" });
    const fieldId = "opl-unlock-password";
    form.createEl("label", {
      cls: "opl-field-label",
      text: t("auth.placeholder"),
      attr: { for: fieldId },
    });

    const input = form.createEl("input", {
      cls: "opl-input",
      type: "password",
      attr: {
        id: fieldId,
        placeholder: t("auth.placeholder"),
        autocomplete: "current-password",
        autocapitalize: "off",
        spellcheck: "false",
        enterkeyhint: "go",
        maxlength: "128",
      },
    });
    this.inputEl = input;

    const errorEl = form.createDiv({ cls: "opl-error", attr: { role: "alert", "aria-live": "polite" } });
    errorEl.hide();
    this.errorEl = errorEl;

    const buttons = form.createDiv({ cls: "opl-modal-buttons" });
    const cancelEl = buttons.createEl("button", {
      cls: "opl-btn",
      text: t("auth.cancel"),
      attr: { type: "button" },
    });
    const submitEl = buttons.createEl("button", {
      cls: "opl-btn mod-cta",
      text: t("auth.unlock"),
      attr: { type: "submit" },
    });
    this.submitEl = submitEl;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void this.submit();
    });
    input.addEventListener("input", () => this.hideError());
    cancelEl.addEventListener("click", () => this.close());

    const focus = () => {
      if (this.opened && this.inputEl) {
        this.inputEl.focus();
        this.inputEl.select();
      }
    };
    window.setTimeout(focus, 30);
    window.setTimeout(focus, 120);
  }

  focus(): void {
    this.inputEl?.focus();
    this.inputEl?.select();
  }

  private hideError(): void {
    if (!this.errorEl) return;
    this.errorEl.hide();
    this.errorEl.removeClass("is-visible");
    this.inputEl?.removeClass("is-invalid");
  }

  private showError(message: string): void {
    if (!this.errorEl) return;
    this.errorEl.setText(message);
    this.errorEl.show();
    this.errorEl.addClass("is-visible");
    this.inputEl?.addClass("is-invalid");
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    if (this.inputEl) this.inputEl.disabled = busy;
    if (this.submitEl) {
      this.submitEl.disabled = busy;
      this.submitEl.setText(busy ? this.plugin.t("auth.checking") : this.plugin.t("auth.unlock"));
    }
  }

  private async submit(): Promise<void> {
    if (this.busy || !this.inputEl) return;
    const password = this.inputEl.value;
    if (password.length === 0) {
      this.showError(this.plugin.t("auth.wrong"));
      this.inputEl.focus();
      return;
    }

    this.setBusy(true);
    this.hideError();
    const ok = await this.plugin.verifyPassword(password);
    if (!this.opened) return;
    this.setBusy(false);

    if (ok) {
      this.close();
      this.onSuccess();
    } else {
      this.showError(this.plugin.t("auth.wrong"));
      this.inputEl.select();
      this.inputEl.focus();
    }
  }

  onClose(): void {
    this.opened = false;
    this.contentEl.empty();
    this.inputEl = null;
    this.submitEl = null;
    this.errorEl = null;
    this.onClosed?.();
  }
}

export interface ConfirmModalOptions {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
}

export class ConfirmModal extends Modal {
  private readonly options: ConfirmModalOptions;
  private confirmed = false;

  constructor(app: App, options: ConfirmModalOptions) {
    super(app);
    this.options = options;
  }

  onOpen(): void {
    const { contentEl, titleEl, modalEl } = this;
    const { title, body, confirmLabel, cancelLabel, danger, onConfirm } = this.options;
    modalEl.addClass("opl-modal", "opl-confirm-modal");
    titleEl.setText(title);
    contentEl.empty();
    contentEl.createEl("p", { cls: "opl-modal-desc", text: body });

    const buttons = contentEl.createDiv({ cls: "opl-modal-buttons" });
    const cancelEl = buttons.createEl("button", {
      cls: "opl-btn",
      text: cancelLabel,
      attr: { type: "button" },
    });
    const confirmEl = buttons.createEl("button", {
      cls: danger ? "opl-btn mod-warning" : "opl-btn mod-cta",
      text: confirmLabel,
      attr: { type: "button" },
    });

    cancelEl.addEventListener("click", () => this.close());
    confirmEl.addEventListener("click", () => {
      if (this.confirmed) return;
      this.confirmed = true;
      confirmEl.disabled = true;
      cancelEl.disabled = true;
      void Promise.resolve()
        .then(onConfirm)
        .catch((error) => console.error("[Password Locker] Confirmation action failed.", error))
        .finally(() => this.close());
    });

    window.setTimeout(() => cancelEl.focus(), 30);
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
