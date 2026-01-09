import type { IFuseOptions } from 'fuse.js';
import type { FlattenedBookmark } from '../types/bookmark';

export const FUSE_OPTIONS: IFuseOptions<FlattenedBookmark> = {
  // Which keys to search
  keys: [
    { name: 'title', weight: 0.6 },
    { name: 'url', weight: 0.3 },
    { name: 'folderPath', weight: 0.1 },
  ],

  // Fuzzy matching configuration
  threshold: 0.4,
  distance: 100,
  ignoreLocation: true,

  // Performance tuning
  useExtendedSearch: false,
  findAllMatches: false,
  minMatchCharLength: 2,

  // Result enrichment
  includeScore: true,
  includeMatches: true,

  // Sorting
  sortFn: (a, b) => a.score - b.score,
};

// Debounce timing for search input
export const SEARCH_DEBOUNCE_MS = 150;

// Maximum results to display
export const MAX_SEARCH_RESULTS = 100;

// Minimum query length to trigger search
export const MIN_QUERY_LENGTH = 1;
