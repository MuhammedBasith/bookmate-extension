import { useCallback } from 'react';
import { useBookmarkStore } from '../../store';
import { usePipelineStore } from '../../store/pipelineStore';
import { apiClient } from '../../shared/services/apiClient';
import { API_ENDPOINTS } from '../../shared/constants/api';
import type { SemanticBookmark } from '../../shared/types/bookmark';

interface SemanticSearchResponse {
  results: SemanticBookmark[];
  query: string;
  mode: string;
  totalResults: number;
}

const MIN_QUERY_LENGTH = 2;

/**
 * Returns a `search` function that fires a semantic search request.
 * Call it explicitly (e.g. on Enter) — no auto-debounce.
 */
export function useSemanticSearch() {
  const { searchQuery, selectedFolderId, folders } = useBookmarkStore();
  const {
    searchMode,
    setSemanticResults,
    setIsSemanticSearching,
    clearSemanticResults,
  } = usePipelineStore();

  const selectedFolderPath = selectedFolderId
    ? folders.find((f) => f.id === selectedFolderId)?.path ?? null
    : null;

  const search = useCallback(async () => {
    if (searchMode !== 'semantic') return;
    if (searchQuery.length < MIN_QUERY_LENGTH) {
      clearSemanticResults();
      return;
    }

    setIsSemanticSearching(true);
    try {
      const params = new URLSearchParams({
        q: searchQuery,
        mode: 'semantic',
        limit: '50',
      });
      const data = await apiClient.get<SemanticSearchResponse>(
        `${API_ENDPOINTS.BOOKMARKS_SEARCH}?${params.toString()}`
      );

      let results = data.results;

      // Client-side folder filtering
      if (selectedFolderPath) {
        results = results.filter(
          (r) => r.folderPath?.includes(selectedFolderPath)
        );
      }

      setSemanticResults(results);
    } catch (error) {
      console.error('Semantic search failed:', error);
      setSemanticResults([]);
    }
  }, [searchQuery, searchMode, selectedFolderPath, setSemanticResults, setIsSemanticSearching, clearSemanticResults]);

  return { search };
}
