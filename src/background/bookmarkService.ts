import type { FlattenedBookmark, BookmarkFolder } from '../shared/types/bookmark';
import { flattenBookmarkTree, extractFolders } from '../shared/utils/bookmarkTransformer';

const CACHE_TTL = 60_000; // 1 minute

class BookmarkService {
  private cachedBookmarks: FlattenedBookmark[] | null = null;
  private cachedFolders: BookmarkFolder[] | null = null;
  private cacheTimestamp: number = 0;

  async getAllBookmarks(): Promise<FlattenedBookmark[]> {
    if (this.isCacheValid() && this.cachedBookmarks) {
      return this.cachedBookmarks;
    }

    const tree = await chrome.bookmarks.getTree();
    this.cachedBookmarks = flattenBookmarkTree(tree);
    this.cachedFolders = extractFolders(tree);
    this.cacheTimestamp = Date.now();

    return this.cachedBookmarks;
  }

  async getFolders(): Promise<BookmarkFolder[]> {
    if (this.isCacheValid() && this.cachedFolders) {
      return this.cachedFolders;
    }

    await this.getAllBookmarks();
    return this.cachedFolders!;
  }

  async getBookmarksByFolder(folderId: string): Promise<FlattenedBookmark[]> {
    const allBookmarks = await this.getAllBookmarks();
    return allBookmarks.filter(
      (b) => b.folderId === folderId || b.ancestorIds.includes(folderId)
    );
  }

  invalidateCache(): void {
    this.cachedBookmarks = null;
    this.cachedFolders = null;
    this.cacheTimestamp = 0;

    // Notify popup of cache invalidation
    chrome.runtime.sendMessage({ type: 'BOOKMARKS_UPDATED' }).catch(() => {
      // Popup might not be open, ignore error
    });
  }

  private isCacheValid(): boolean {
    return this.cacheTimestamp > 0 && Date.now() - this.cacheTimestamp < CACHE_TTL;
  }
}

export const bookmarkService = new BookmarkService();
