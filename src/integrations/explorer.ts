import { TAbstractFile, TFolder, WorkspaceLeaf, setIcon, setTooltip } from "obsidian";
import type PasswordLockerPlugin from "../main";
import { isDirectLockedRoot, isPathUnderLockedFolder } from "../core";

interface ExplorerFileItem {
  file: TAbstractFile;
  el: HTMLElement;
  selfEl?: HTMLElement;
  collapsed?: boolean;
  setCollapsed?: (collapsed: boolean, pushHistory?: boolean) => unknown;
}

interface FileExplorerViewLike {
  containerEl: HTMLElement;
  fileItems?: Record<string, ExplorerFileItem>;
  files?: WeakMap<HTMLElement, TAbstractFile>;
}

type CapturedEvent = "click" | "auxclick" | "contextmenu";

/**
 * Integrates with the core File Explorer view.
 *
 * Locked root folders stay visible with a lock badge, are forced collapsed and
 * are guarded against clicks. Everything beneath them receives a CSS class that
 * hides it. All hooks are feature-detected so a future Obsidian DOM change
 * degrades gracefully instead of breaking the explorer.
 */
export class ExplorerController {
  private readonly plugin: PasswordLockerPlugin;
  private readonly installations = new Map<HTMLElement, Array<{ type: CapturedEvent; handler: EventListener }>>();
  private readonly views = new Map<HTMLElement, FileExplorerViewLike>();
  private syncQueued = false;
  private syncTimer: number | null = null;

  constructor(plugin: PasswordLockerPlugin) {
    this.plugin = plugin;
  }

  sync(): void {
    const activeContainers = new Set<HTMLElement>();

    for (const leaf of this.plugin.app.workspace.getLeavesOfType("file-explorer")) {
      const view = leaf.view as unknown as FileExplorerViewLike | null;
      if (!view || !view.containerEl || typeof view.containerEl.addEventListener !== "function" || !view.fileItems) {
        continue;
      }
      activeContainers.add(view.containerEl);
      this.views.set(view.containerEl, view);
      this.installHandlers(view.containerEl);
      this.decorateAll(view);
    }

    for (const [containerEl, handlers] of Array.from(this.installations.entries())) {
      if (activeContainers.has(containerEl)) continue;
      if (!containerEl.isConnected) {
        this.removeHandlers(containerEl, handlers);
        this.installations.delete(containerEl);
        this.views.delete(containerEl);
      }
    }
  }

  schedule(): void {
    if (this.syncQueued) return;
    this.syncQueued = true;
    this.syncTimer = window.setTimeout(() => {
      this.syncQueued = false;
      this.syncTimer = null;
      this.sync();
    }, 0);
  }

  private decorateAll(view: FileExplorerViewLike): void {
    const fileItems = view.fileItems;
    if (!fileItems) return;
    for (const item of Object.values(fileItems)) {
      if (!item || !item.el || !item.file) continue;
      this.decorateItem(item);
    }
  }

  private decorateItem(item: ExplorerFileItem): void {
    const { el, file } = item;
    const path = file.path;
    const selfEl =
      item.selfEl ?? (el.querySelector(":scope > .tree-item-self") as HTMLElement | null);
    if (!selfEl) return;

    const settings = this.plugin.settings;
    const locked = this.plugin.isVaultLocked();
    const roots = settings.lockedFolders;
    const isRoot = isDirectLockedRoot(path, roots);
    const isFolder = file instanceof TFolder || typeof item.setCollapsed === "function";
    const protectedRoot = isRoot && isFolder;
    const hidden = locked && !isRoot && isPathUnderLockedFolder(path, roots);

    el.dataset.oplPath = path;
    selfEl.dataset.oplPath = path;
    el.classList.toggle("opl-hidden-item", hidden);
    el.classList.toggle("opl-locked-root", protectedRoot && locked);
    el.classList.toggle("opl-unlocked-root", protectedRoot && !locked);

    const doc = el.ownerDocument;
    let badge = selfEl.querySelector(":scope > .opl-lock-badge") as HTMLElement | null;

    if (protectedRoot) {
      if (!badge) {
        badge = doc.createElement("span");
        badge.className = "opl-lock-badge";
        selfEl.appendChild(badge);
      }

      const icon = locked ? "lock" : "lock-open";
      const tooltip = this.plugin.t(locked ? "explorer.badgeLocked" : "explorer.badgeUnlocked");
      if (badge.dataset.oplIcon !== icon || badge.dataset.oplLocale !== this.plugin.locale) {
        badge.replaceChildren();
        setIcon(badge, icon);
        badge.dataset.oplIcon = icon;
        badge.dataset.oplLocale = this.plugin.locale;
      }
      if (badge.dataset.oplTip !== tooltip) {
        setTooltip(badge, tooltip);
        badge.dataset.oplTip = tooltip;
      }

      if (locked && item.collapsed === false && typeof item.setCollapsed === "function") {
        try {
          void Promise.resolve(item.setCollapsed(true, false)).catch(() => undefined);
        } catch {
          // Explorer internals may throw while the view is not fully mounted.
        }
      }
    } else if (badge) {
      badge.remove();
    }
  }

  private installHandlers(containerEl: HTMLElement): void {
    if (this.installations.has(containerEl)) return;

    const handler: EventListener = (event) => {
      if (!this.plugin.isVaultLocked()) return;
      const target = event.target as { closest?: (selector: string) => Element | null } | null;
      if (!target || typeof target.closest !== "function") return;

      const titleEl = target.closest(".nav-folder-title, .nav-file-title") as HTMLElement | null;
      if (!titleEl || !containerEl.contains(titleEl)) return;

      const navEl = titleEl.parentElement as HTMLElement | null;
      const view = this.views.get(containerEl);
      const resolvedFromView = navEl ? (view?.files?.get(navEl) as TAbstractFile | undefined) : undefined;
      const path = navEl?.dataset.oplPath ?? resolvedFromView?.path ?? titleEl.dataset.oplPath;
      if (!path) return;
      if (!isPathUnderLockedFolder(path, this.plugin.settings.lockedFolders)) return;

      // Capture phase runs before Obsidian's delegated bubble handlers.
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      this.plugin.requestUnlock();
    };

    const types: CapturedEvent[] = ["click", "auxclick", "contextmenu"];
    const registered: Array<{ type: CapturedEvent; handler: EventListener }> = [];
    for (const type of types) {
      containerEl.addEventListener(type, handler, true);
      registered.push({ type, handler });
    }
    this.installations.set(containerEl, registered);
  }

  private removeHandlers(
    containerEl: HTMLElement,
    handlers: Array<{ type: CapturedEvent; handler: EventListener }>,
  ): void {
    for (const { type, handler } of handlers) {
      containerEl.removeEventListener(type, handler, true);
    }
  }

  teardown(): void {
    if (this.syncTimer !== null) {
      window.clearTimeout(this.syncTimer);
      this.syncTimer = null;
    }
    this.syncQueued = false;

    for (const [containerEl, handlers] of Array.from(this.installations.entries())) {
      this.removeHandlers(containerEl, handlers);
    }
    this.installations.clear();

    const currentLeaves = new Set<WorkspaceLeaf>(this.plugin.app.workspace.getLeavesOfType("file-explorer"));
    for (const leaf of currentLeaves) {
      const view = leaf.view as unknown as FileExplorerViewLike | null;
      if (!view?.fileItems) continue;
      for (const item of Object.values(view.fileItems)) {
        if (!item?.el) continue;
        item.el.classList.remove("opl-hidden-item", "opl-locked-root", "opl-unlocked-root");
        delete item.el.dataset.oplPath;
        const selfEl = item.selfEl ?? (item.el.querySelector(":scope > .tree-item-self") as HTMLElement | null);
        if (selfEl) {
          delete selfEl.dataset.oplPath;
          selfEl.querySelector(":scope > .opl-lock-badge")?.remove();
        }
      }
    }
    this.views.clear();
  }
}
