import { TFile, WorkspaceLeaf, setIcon, setTooltip } from "obsidian";
import type PasswordLockerPlugin from "../main";
import { hasLockProtection, isVaultLocked } from "../core";

type AddResultFn = (
  file: TFile | null | undefined,
  result: unknown,
  content: string,
  showTitle?: boolean,
) => unknown;

interface SearchDomLike {
  addResult?: AddResultFn;
}

interface SearchViewLike {
  containerEl?: HTMLElement;
  dom?: SearchDomLike;
  searchComponent?: {
    containerEl?: HTMLElement;
    inputEl?: HTMLInputElement;
  };
  getQuery?: () => string;
  startSearch?: () => void;
}

interface SearchPatch {
  dom: SearchDomLike;
  original: AddResultFn;
  wrapper: AddResultFn;
}

/**
 * Adds a lock button after the global search input that mirrors the global
 * lock state, and filters locked notes out of search results while locked.
 *
 * Filtering happens in the search result sink (`view.dom.addResult`) so the
 * result count, keyboard focus and "copy results" stay consistent with what the
 * user can actually see. If a future Obsidian version changes that internal,
 * the patch is skipped safely and the button still reports state.
 */
export class SearchController {
  private readonly plugin: PasswordLockerPlugin;
  private readonly buttons = new Map<WorkspaceLeaf, HTMLButtonElement>();
  private readonly patches = new Map<SearchDomLike, SearchPatch>();

  constructor(plugin: PasswordLockerPlugin) {
    this.plugin = plugin;
  }

  sync(): void {
    const leaves = this.plugin.app.workspace.getLeavesOfType("search");
    const activeLeaves = new Set(leaves);

    for (const leaf of leaves) {
      const view = leaf.view as unknown as SearchViewLike | null;
      if (!view?.containerEl) continue;
      this.patchSearchDom(view);
      this.ensureButton(leaf, view);
    }

    for (const [leaf, button] of Array.from(this.buttons.entries())) {
      if (!activeLeaves.has(leaf) || !button.isConnected) {
        button.remove();
        this.buttons.delete(leaf);
      }
    }

    this.updateButtons();
  }

  /**
   * The button is a mirror of the single global lock state, never an
   * independent flag: closed lock while the vault is locked (search excludes
   * protected notes), open lock while unlocked (search covers every note).
   */
  updateButtons(): void {
    const settings = this.plugin.settings;
    const protection = hasLockProtection(settings);
    const locked = isVaultLocked(settings, this.plugin.unlocked);

    let icon = "lock";
    let tooltip = this.plugin.t("search.tooltipNoLocks");
    const active = protection && !locked;

    if (protection) {
      if (locked) {
        icon = "lock";
        tooltip = this.plugin.t("search.tooltipLocked");
      } else {
        icon = "lock-open";
        tooltip = this.plugin.t("search.tooltipUnlocked");
      }
    }

    for (const button of this.buttons.values()) {
      button.classList.toggle("is-active", active);
      button.classList.toggle("is-locked", protection && locked);
      button.setAttribute("aria-pressed", active ? "true" : "false");
      if (button.dataset.oplIcon !== icon) {
        button.replaceChildren();
        setIcon(button, icon);
        button.dataset.oplIcon = icon;
      }
      if (button.dataset.oplTip !== tooltip) {
        setTooltip(button, tooltip);
        button.dataset.oplTip = tooltip;
      }
    }
  }

  rerunSearches(): void {
    for (const leaf of this.plugin.app.workspace.getLeavesOfType("search")) {
      const view = leaf.view as unknown as SearchViewLike | null;
      if (!view) continue;
      this.patchSearchDom(view);
      const query = view.getQuery?.() ?? view.searchComponent?.inputEl?.value ?? "";
      if (!query.trim() || typeof view.startSearch !== "function") continue;
      try {
        view.startSearch();
      } catch (error) {
        console.warn("[Password Locker] Could not refresh search results.", error);
      }
    }
  }

  private patchSearchDom(view: SearchViewLike): boolean {
    const dom = view.dom;
    if (!dom || typeof dom.addResult !== "function") return false;

    const existing = this.patches.get(dom);
    if (existing && dom.addResult === existing.wrapper) return false;

    const original = dom.addResult;
    const wrapper: AddResultFn = (file, result, content, showTitle) => {
      const path = file && typeof file.path === "string" ? file.path : "";
      if (path && this.plugin.shouldExcludeFromSearch(path)) return undefined;
      return original.call(dom, file, result, content, showTitle);
    };

    dom.addResult = wrapper;
    this.patches.set(dom, { dom, original, wrapper });
    return true;
  }

  private ensureButton(leaf: WorkspaceLeaf, view: SearchViewLike): void {
    let button = this.buttons.get(leaf);
    if (button && button.isConnected) return;

    const containerEl = view.containerEl;
    if (!containerEl) return;

    const searchInputContainer =
      (containerEl.querySelector(".search-row .search-input-container") as HTMLElement | null) ??
      view.searchComponent?.containerEl ??
      (containerEl.querySelector(".search-input-container") as HTMLElement | null);
    if (!searchInputContainer || !searchInputContainer.parentElement) return;

    const doc = containerEl.ownerDocument;
    button = doc.createElement("button");
    button.type = "button";
    button.className = "clickable-icon opl-search-toggle";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.plugin.handleSearchLockClick();
    });

    // Place the toggle directly after the search input container, before the
    // built-in search options button.
    searchInputContainer.insertAdjacentElement("afterend", button);
    this.buttons.set(leaf, button);
  }

  teardown(): void {
    for (const button of this.buttons.values()) button.remove();
    this.buttons.clear();

    for (const patch of this.patches.values()) {
      if (patch.dom.addResult === patch.wrapper) {
        patch.dom.addResult = patch.original;
      }
    }
    this.patches.clear();
  }
}
