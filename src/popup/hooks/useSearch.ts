import { useEffect, useMemo } from 'react';
import { useBookmarkStore } from '../../store';
import { searchService } from '../../shared/services/searchService';
import { useDebounce } from './useDebounce';
import { SEARCH_DEBOUNCE_MS, MIN_QUERY_LENGTH, MAX_SEARCH_RESULTS } from '../../shared/constants/search';

export function useSearch() {
  const {
    bookmarks,
    searchQuery,
    selectedFolderId,
    setSearchQuery,
    setSearchResults,
    setIsSearching,
  } = useBookmarkStore();

  const debouncedQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_MS);

  // Filter bookmarks by folder if selected
  const filteredBookmarks = useMemo(() => {
    if (!selectedFolderId) return bookmarks;
    return bookmarks.filter(
      (b) => b.folderId === selectedFolderId || b.ancestorIds.includes(selectedFolderId)
    );
  }, [bookmarks, selectedFolderId]);

  // Build search index when bookmarks or folder filter changes
  useEffect(() => {
    if (filteredBookmarks.length > 0) {
      searchService.buildIndex(filteredBookmarks);
    }
  }, [filteredBookmarks]);

  // Perform search when debounced query changes
  useEffect(() => {
    setIsSearching(searchQuery !== debouncedQuery);

    if (debouncedQuery.length >= MIN_QUERY_LENGTH) {
      const results = searchService.search(debouncedQuery, { limit: MAX_SEARCH_RESULTS });
      setSearchResults(results.map((r) => r.item));
    } else {
      // Show all filtered bookmarks sorted by date when no query
      const sorted = [...filteredBookmarks].sort((a, b) => b.dateAdded - a.dateAdded);
      setSearchResults(sorted.slice(0, MAX_SEARCH_RESULTS));
    }
  }, [debouncedQuery, filteredBookmarks, searchQuery, setSearchResults, setIsSearching]);

  return {
    searchQuery,
    setSearchQuery,
    isSearching: searchQuery !== debouncedQuery,
  };
}
