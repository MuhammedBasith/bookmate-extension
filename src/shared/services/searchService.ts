import Fuse, { FuseResultMatch } from 'fuse.js';
import type { FlattenedBookmark } from '../types/bookmark';
import { FUSE_OPTIONS } from '../constants/search';

export interface SearchResult {
  item: FlattenedBookmark;
  score: number;
  matches: readonly FuseResultMatch[];
}

export interface SearchOptions {
  limit?: number;
}

class SearchService {
  private fuse: Fuse<FlattenedBookmark> | null = null;
  private indexedBookmarks: FlattenedBookmark[] = [];

  /**
   * Build or rebuild the Fuse.js index
   */
  buildIndex(bookmarks: FlattenedBookmark[]): void {
    this.indexedBookmarks = bookmarks;
    this.fuse = new Fuse(bookmarks, FUSE_OPTIONS);
  }

  /**
   * Perform fuzzy search on bookmarks
   */
  search(query: string, options: SearchOptions = {}): SearchResult[] {
    if (!this.fuse) {
      console.warn('Search index not built');
      return [];
    }

    if (!query.trim()) {
      // Return all bookmarks sorted by date when no query
      const limit = options.limit ?? 100;
      return this.indexedBookmarks.slice(0, limit).map((bookmark) => ({
        item: bookmark,
        score: 1,
        matches: [],
      }));
    }

    const results = this.fuse.search(query, {
      limit: options.limit ?? 50,
    });

    return results.map((result) => ({
      item: result.item,
      score: result.score ?? 0,
      matches: result.matches ?? [],
    }));
  }

  /**
   * Clear the search index
   */
  clearIndex(): void {
    this.fuse = null;
    this.indexedBookmarks = [];
  }

  /**
   * Get all indexed bookmarks
   */
  getAllBookmarks(): FlattenedBookmark[] {
    return this.indexedBookmarks;
  }
}

export const searchService = new SearchService();
