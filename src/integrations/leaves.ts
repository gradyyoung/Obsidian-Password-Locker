import { WorkspaceLeaf, setIcon, setTooltip } from "obsidian";
import type PasswordLockerPlugin from "../main";
import { getLockedRootForPath } from "../core";

type ViewWithFile = {
  file?: { path?: string } | null;
  containerEl?: HTMLElement;
  contentEl?: HTMLElement;
};

type LeafWithTabHeader = WorkspaceLeaf & {
  tabHeaderEl?: HTMLElement | null;
  tabHeaderInnerTitleEl?: HTMLElement | null;
};

/**
 * Covers any leaf that shows a locked file with an in-place lock screen.
 * The original view stays mounted underneath (hidden via CSS) so unlocking
 * restores the tab exactly where the user left it.
 */
export class LeafGuard {
  private readonly plugin: PasswordLockerPlugin;
  private applyQueued = false;
  private applyTimer: number | null = null;

  constructor(plugin: PasswordLockerPlugin) {
    this.plugin = plugin;
  }

  applyAll(): void {
    this.plugin.app.workspace.iterateAllLeaves((leaf) => this.applyToLeaf(leaf));
  }

  scheduleApply(): void {
    if (this.applyQueued) return;
    this.applyQueued = true;
    this.applyTimer = window.setTimeout(() => {
      this.applyQueued = false;
      this.applyTimer = null;
      this.applyAll();
    }, 0);
  }

  private applyToLeaf(leaf: WorkspaceLeaf): void {
    const view = leaf.view as unknown as ViewWithFile | null;
    const path = view?.file?.path;
    const containerEl = view?.containerEl;

    this.updateTabLock(leaf, typeof path === "string" ? path : undefined);

    if (!view || !containerEl || typeof path !== "string") return;

    const root =
      this.plugin.isVaultLocked() ? getLockedRootForPath(path, this.plugin.settings.lockedFolders) : null;
    if (!root) {
      this.removeOverlay(containerEl, view.contentEl);
      return;
    }

    const contentEl = view.contentEl;
    if (!contentEl) return;

    containerEl.addClass("opl-leaf-locked");
    let overlay = this.findOverlay(contentEl);
    if (!overlay) {
      overlay = contentEl.ownerDocument.createElement("div");
      overlay.className = "opl-lock-screen";
      contentEl.appendChild(overlay);
    }
    this.renderOverlay(overlay, root);
  }

  /** Shows a small lock icon right after the tab title while the note is hidden. */
  private updateTabLock(leaf: WorkspaceLeaf, path: string | undefined): void {
    const header = (leaf as LeafWithTabHeader).tabHeaderEl;
    if (!header || typeof header.querySelector !== "function") return;

    const root =
      path && this.plugin.isVaultLocked()
        ? getLockedRootForPath(path, this.plugin.settings.lockedFolders)
        : null;
    let badge = header.querySelector(".opl-tab-lock") as HTMLElement | null;

    if (!root) {
      badge?.remove();
      return;
    }

    const titleEl =
      (leaf as LeafWithTabHeader).tabHeaderInnerTitleEl ??
      header.querySelector(".workspace-tab-header-inner-title");
    const inner = titleEl?.parentElement ?? header.querySelector(".workspace-tab-header-inner");
    if (!inner || typeof inner.appendChild !== "function" || !titleEl) {
      badge?.remove();
      return;
    }

    if (!badge) {
      badge = header.ownerDocument.createElement("span");
      badge.className = "opl-tab-lock";
      titleEl.insertAdjacentElement("afterend", badge);
    } else if (badge.previousElementSibling !== titleEl) {
      titleEl.insertAdjacentElement("afterend", badge);
    }

    if (badge.dataset.oplLocale !== this.plugin.locale) {
      badge.replaceChildren();
      setIcon(badge, "lock");
      setTooltip(badge, this.plugin.t("lockScreen.title"));
      badge.dataset.oplLocale = this.plugin.locale;
    }
  }

  private findOverlay(contentEl: HTMLElement): HTMLElement | null {
    for (const child of Array.from(contentEl.children)) {
      if (child.classList?.contains("opl-lock-screen")) return child as HTMLElement;
    }
    return null;
  }

  private renderOverlay(overlay: HTMLElement, root: string): void {
    if (overlay.dataset.oplRoot === root && overlay.dataset.oplLocale === this.plugin.locale) return;

    const t = this.plugin.t;
    const doc = overlay.ownerDocument;
    overlay.dataset.oplRoot = root;
    overlay.dataset.oplLocale = this.plugin.locale;
    overlay.replaceChildren();

    const card = doc.createElement("div");
    card.className = "opl-lock-card";

    const iconWrap = doc.createElement("div");
    iconWrap.className = "opl-lock-icon";
    setIcon(iconWrap, "lock");
    card.appendChild(iconWrap);

    const title = doc.createElement("h2");
    title.className = "opl-lock-title";
    title.textContent = t("lockScreen.title");
    card.appendChild(title);

    const desc = doc.createElement("p");
    desc.className = "opl-lock-desc";
    desc.textContent = t("lockScreen.desc");
    card.appendChild(desc);

    const button = doc.createElement("button");
    button.type = "button";
    button.className = "opl-btn mod-cta opl-lock-unlock";
    const buttonIcon = doc.createElement("span");
    buttonIcon.className = "opl-btn-icon";
    setIcon(buttonIcon, "lock-open");
    const buttonLabel = doc.createElement("span");
    buttonLabel.textContent = t("lockScreen.button");
    button.append(buttonIcon, buttonLabel);
    button.addEventListener("click", () => this.plugin.requestUnlock());
    card.appendChild(button);

    overlay.appendChild(card);
  }

  private removeOverlay(containerEl: HTMLElement, contentEl?: HTMLElement): void {
    containerEl.removeClass("opl-leaf-locked");
    if (!contentEl) return;
    for (const child of Array.from(contentEl.children)) {
      if (child.classList?.contains("opl-lock-screen")) child.remove();
    }
  }

  teardown(): void {
    if (this.applyTimer !== null) {
      window.clearTimeout(this.applyTimer);
      this.applyTimer = null;
    }
    this.applyQueued = false;
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view as unknown as ViewWithFile | null;
      if (view?.containerEl && view.contentEl) this.removeOverlay(view.containerEl, view.contentEl);
      const header = (leaf as LeafWithTabHeader).tabHeaderEl;
      if (header && typeof header.querySelectorAll === "function") {
        for (const badge of Array.from(header.querySelectorAll(".opl-tab-lock"))) badge.remove();
      }
    });
  }
}
