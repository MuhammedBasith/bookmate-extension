/**
 * Tab Bundle Service
 *
 * Handles creating, restoring, and managing tab bundles (sessions).
 * Tab bundles are stored as bookmark folders under "BookMate Sessions".
 */

import type {
  TabBundle,
  TabBundleItem,
  CreateBundleOptions,
} from '@shared/types/tabBundle';
import {
  SESSIONS_FOLDER_KEY,
  SESSIONS_FOLDER_NAME,
} from '@shared/types/tabBundle';

class TabBundleService {
  private sessionsFolderId: string | null = null;

  /**
   * Ensure the "BookMate Sessions" folder exists, create if not
   */
  async ensureSessionsFolder(): Promise<string> {
    // Check if we have a cached folder ID
    if (this.sessionsFolderId) {
      // Verify it still exists
      try {
        await chrome.bookmarks.get(this.sessionsFolderId);
        return this.sessionsFolderId;
      } catch {
        // Folder was deleted, need to find or create
        this.sessionsFolderId = null;
      }
    }

    // Check storage for saved folder ID
    const stored = await chrome.storage.local.get([SESSIONS_FOLDER_KEY]);
    if (stored[SESSIONS_FOLDER_KEY]) {
      try {
        await chrome.bookmarks.get(stored[SESSIONS_FOLDER_KEY]);
        this.sessionsFolderId = stored[SESSIONS_FOLDER_KEY] as string;
        return this.sessionsFolderId;
      } catch {
        // Folder was deleted
      }
    }

    // Search for existing folder
    const results = await chrome.bookmarks.search({ title: SESSIONS_FOLDER_NAME });
    const existing = results.find((b) => !b.url && b.title === SESSIONS_FOLDER_NAME);

    if (existing) {
      this.sessionsFolderId = existing.id;
      await chrome.storage.local.set({ [SESSIONS_FOLDER_KEY]: existing.id });
      return existing.id;
    }

    // Create new folder in "Other Bookmarks" (id: "2")
    const folder = await chrome.bookmarks.create({
      parentId: '2', // "Other Bookmarks"
      title: SESSIONS_FOLDER_NAME,
    });

    this.sessionsFolderId = folder.id;
    await chrome.storage.local.set({ [SESSIONS_FOLDER_KEY]: folder.id });
    return folder.id;
  }

  /**
   * Get all tab bundles
   */
  async getBundles(): Promise<TabBundle[]> {
    const sessionsFolderId = await this.ensureSessionsFolder();
    const children = await chrome.bookmarks.getChildren(sessionsFolderId);

    const bundles: TabBundle[] = [];

    for (const child of children) {
      if (!child.url) {
        // It's a folder (bundle)
        const tabs = await chrome.bookmarks.getChildren(child.id);
        const tabItems: TabBundleItem[] = tabs
          .filter((t) => t.url)
          .map((t, index) => ({
            id: t.id,
            title: t.title,
            url: t.url!,
            index,
          }));

        bundles.push({
          id: child.id,
          name: child.title,
          dateCreated: child.dateAdded || Date.now(),
          tabs: tabItems,
          tabCount: tabItems.length,
        });
      }
    }

    // Sort by date descending (newest first)
    return bundles.sort((a, b) => b.dateCreated - a.dateCreated);
  }

  /**
   * Create a new tab bundle from all open tabs
   */
  async createBundle(options: CreateBundleOptions = {}): Promise<TabBundle> {
    const sessionsFolderId = await this.ensureSessionsFolder();

    // Get all tabs in current window
    const tabs = await chrome.tabs.query({ currentWindow: true });

    // Filter out chrome:// and extension pages
    const validTabs = tabs.filter(
      (tab) =>
        tab.url &&
        !tab.url.startsWith('chrome://') &&
        !tab.url.startsWith('chrome-extension://') &&
        !tab.url.startsWith('about:') &&
        !tab.url.startsWith('edge://') &&
        !tab.url.startsWith('brave://')
    );

    if (validTabs.length === 0) {
      throw new Error('No valid tabs to save');
    }

    // Generate folder name with date
    const date = new Date();
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const folderName = options.customName
      ? `${dateStr} - ${options.customName}`
      : dateStr;

    // Create bundle folder
    const bundleFolder = await chrome.bookmarks.create({
      parentId: sessionsFolderId,
      title: folderName,
    });

    // Add tabs as bookmarks
    const tabItems: TabBundleItem[] = [];
    for (let i = 0; i < validTabs.length; i++) {
      const tab = validTabs[i];
      const bookmark = await chrome.bookmarks.create({
        parentId: bundleFolder.id,
        title: tab.title || tab.url!,
        url: tab.url!,
      });
      tabItems.push({
        id: bookmark.id,
        title: bookmark.title,
        url: bookmark.url!,
        index: i,
      });
    }

    return {
      id: bundleFolder.id,
      name: folderName,
      dateCreated: bundleFolder.dateAdded || Date.now(),
      tabs: tabItems,
      tabCount: tabItems.length,
    };
  }

  /**
   * Restore (open) all tabs from a bundle in a new window
   */
  async restoreBundle(bundleId: string): Promise<void> {
    const children = await chrome.bookmarks.getChildren(bundleId);
    const urls = children.filter((c) => c.url).map((c) => c.url!);

    if (urls.length === 0) {
      throw new Error('Bundle is empty');
    }

    // Open all tabs in a new window
    await chrome.windows.create({ url: urls });
  }

  /**
   * Delete a bundle
   */
  async deleteBundle(bundleId: string): Promise<void> {
    await chrome.bookmarks.removeTree(bundleId);
  }

  /**
   * Open a single tab from a bundle in the current window
   */
  async openTab(tabId: string): Promise<void> {
    const bookmark = await chrome.bookmarks.get(tabId);
    if (bookmark[0]?.url) {
      await chrome.tabs.create({ url: bookmark[0].url });
    }
  }
}

export const tabBundleService = new TabBundleService();
