import type PasswordLockerPlugin from "../main";
import { isPathUnderLockedFolder } from "../core";

interface QuickSwitcherSuggestion {
  type?: string;
  file?: { path?: string } | null;
  item?: { type?: string; path?: string } | null;
  path?: string;
}

type GetSuggestionsFn = (query: string) => unknown;

interface SwitcherModalLike {
  getSuggestions?: GetSuggestionsFn;
  updateSuggestions?: () => void;
  chooser?: unknown;
}

interface LinkSuggestManagerLike {
  getSuggestionsAsync?: (runnable: unknown, query: string) => unknown;
}

interface EditorSuggestRegistryLike {
  suggests?: Array<{ suggestManager?: LinkSuggestManagerLike }>;
  close?: () => void;
}

/**
 * Filters locked paths out of:
 *  - the Quick Switcher (Ctrl/Cmd+O) results, including recents, aliases and bookmarks
 *  - wiki-link autocomplete suggestions inside the editor (`[[...`)
 *
 * Both are internal Obsidian objects, so every access is feature-detected and
 * the original methods are restored on unload.
 */
export class SwitcherController {
  private readonly plugin: PasswordLockerPlugin;
  private readonly observers: MutationObserver[] = [];
  private readonly watchedDocuments = new WeakSet<Document>();
  private readonly modalPatches = new Map<SwitcherModalLike, GetSuggestionsFn>();
  private readonly suggestPatches = new Map<LinkSuggestManagerLike, LinkSuggestManagerLike["getSuggestionsAsync"]>();

  constructor(plugin: PasswordLockerPlugin) {
    this.plugin = plugin;
  }

  mount(): void {
    this.watchDocument(document);
    this.patchEditorSuggests();
  }

  /** Observes a document (main window or popout) for newly opened modals. */
  watchDocument(doc: Document): void {
    if (this.watchedDocuments.has(doc) || !doc.body) return;
    this.watchedDocuments.add(doc);

    const ObserverCtor = doc.defaultView?.MutationObserver ?? MutationObserver;
    const observer = new ObserverCtor((mutations) => {
      for (const mutation of mutations) {
        for (const node of Array.from(mutation.addedNodes)) {
          if (node.nodeType !== 1) continue;
          const element = node as Element;
          if (element.classList?.contains("modal-container") || element.querySelector?.(".modal-container")) {
            this.scheduleModalPatch();
            return;
          }
        }
      }
    });
    observer.observe(doc.body, { childList: true });
    this.observers.push(observer);
    this.scheduleModalPatch();
  }

  /** Re-applies the filter to an already-open Quick Switcher after a lock/unlock. */
  refreshOpenSwitcher(): void {
    const modal = this.getActiveSwitcherModal();
    if (!modal || !this.modalPatches.has(modal)) return;
    try {
      modal.updateSuggestions?.();
    } catch (error) {
      console.warn("[Password Locker] Could not refresh quick switcher suggestions.", error);
    }
  }

  closeEditorSuggestions(): void {
    try {
      this.getEditorSuggestRegistry()?.close?.();
    } catch {
      // Best-effort only.
    }
  }

  patchEditorSuggests(): void {
    const registry = this.getEditorSuggestRegistry();
    const suggests = registry?.suggests;
    if (!Array.isArray(suggests)) return;

    for (const suggest of suggests) {
      const manager = suggest?.suggestManager;
      if (!manager || typeof manager.getSuggestionsAsync !== "function") continue;
      if (this.suggestPatches.has(manager)) continue;

      const original = manager.getSuggestionsAsync.bind(manager);
      const wrapped = async (runnable: unknown, query: string): Promise<unknown> => {
        const results = await original(runnable, query);
        if (!Array.isArray(results) || !this.plugin.isVaultLocked()) return results;
        const roots = this.plugin.settings.lockedFolders;
        return results.filter((item: unknown) => {
          const entry = item as { file?: { path?: string } | null; path?: string } | null;
          const path = entry?.file?.path ?? entry?.path;
          return typeof path !== "string" || !isPathUnderLockedFolder(path, roots);
        });
      };

      manager.getSuggestionsAsync = wrapped;
      this.suggestPatches.set(manager, original as LinkSuggestManagerLike["getSuggestionsAsync"]);
    }
  }

  private getApp(): unknown {
    return this.plugin.app;
  }

  private getActiveSwitcherModal(): SwitcherModalLike | null {
    try {
      const app = this.getApp() as {
        internalPlugins?: { getPluginById?: (id: string) => { instance?: { activeModal?: SwitcherModalLike } } | null };
      };
      const instance = app.internalPlugins?.getPluginById?.("switcher")?.instance;
      const modal = instance?.activeModal;
      return modal ?? null;
    } catch {
      return null;
    }
  }

  private getEditorSuggestRegistry(): EditorSuggestRegistryLike | null {
    try {
      const workspace = (this.getApp() as { workspace?: { editorSuggest?: EditorSuggestRegistryLike } }).workspace;
      return workspace?.editorSuggest ?? null;
    } catch {
      return null;
    }
  }

  private scheduleModalPatch(): void {
    window.setTimeout(() => this.patchActiveSwitcherModal(), 0);
  }

  private patchActiveSwitcherModal(): void {
    const modal = this.getActiveSwitcherModal();
    if (!modal || typeof modal.getSuggestions !== "function" || !modal.chooser) return;
    if (this.modalPatches.has(modal)) return;

    const original = modal.getSuggestions.bind(modal);
    const wrapped: GetSuggestionsFn = (query: string) => {
      const results = original(query);
      if (results && typeof (results as Promise<unknown>).then === "function") {
        return (results as Promise<unknown>).then((resolved) => this.filterQuickSwitcherResults(resolved));
      }
      return this.filterQuickSwitcherResults(results);
    };

    modal.getSuggestions = wrapped;
    this.modalPatches.set(modal, original);

    // The modal may have computed its initial (recent files) list before the
    // patch landed; recompute it using the filtered method.
    try {
      modal.updateSuggestions?.();
    } catch (error) {
      console.warn("[Password Locker] Could not filter quick switcher suggestions.", error);
    }
  }

  private filterQuickSwitcherResults(results: unknown): unknown {
    if (!Array.isArray(results)) return results;
    if (!this.plugin.isVaultLocked()) return results;

    const roots = this.plugin.settings.lockedFolders;
    return results.filter((item) => {
      if (!item || typeof item !== "object") return true;
      const suggestion = item as QuickSwitcherSuggestion;

      if (suggestion.type === "file" || suggestion.type === "alias") {
        return !isPathUnderLockedFolder(suggestion.file?.path, roots);
      }
      if (suggestion.type === "bookmark" && suggestion.item) {
        const bookmark = suggestion.item;
        if (
          (bookmark.type === "file" ||
            bookmark.type === "folder" ||
            bookmark.type === "heading" ||
            bookmark.type === "block") &&
          typeof bookmark.path === "string"
        ) {
          return !isPathUnderLockedFolder(bookmark.path, roots);
        }
      }
      return true;
    });
  }

  teardown(): void {
    for (const observer of this.observers) observer.disconnect();
    this.observers.length = 0;

    for (const [modal, original] of this.modalPatches.entries()) {
      modal.getSuggestions = original;
    }
    this.modalPatches.clear();

    for (const [manager, original] of this.suggestPatches.entries()) {
      if (original) manager.getSuggestionsAsync = original;
    }
    this.suggestPatches.clear();
  }
}
