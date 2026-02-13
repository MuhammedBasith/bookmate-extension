import { create } from 'zustand';
import type { SemanticBookmark, PipelineStatus } from '../shared/types/bookmark';
import { apiClient } from '../shared/services/apiClient';
import { API_ENDPOINTS } from '../shared/constants/api';

interface PipelineStore {
  // State
  searchMode: 'text' | 'semantic';
  semanticResults: SemanticBookmark[];
  isSemanticSearching: boolean;
  pipelineStatus: PipelineStatus | null;
  isRetrying: boolean;

  // Actions
  setSearchMode: (mode: 'text' | 'semantic') => void;
  setSemanticResults: (results: SemanticBookmark[]) => void;
  setIsSemanticSearching: (searching: boolean) => void;
  fetchPipelineStatus: () => Promise<void>;
  retryFailedBookmarks: () => Promise<void>;
  clearSemanticResults: () => void;
}

export const usePipelineStore = create<PipelineStore>((set, get) => ({
  searchMode: 'text',
  semanticResults: [],
  isSemanticSearching: false,
  pipelineStatus: null,
  isRetrying: false,

  setSearchMode: (searchMode) => set({ searchMode }),
  setSemanticResults: (semanticResults) => set({ semanticResults, isSemanticSearching: false }),
  setIsSemanticSearching: (isSemanticSearching) => set({ isSemanticSearching }),
  clearSemanticResults: () => set({ semanticResults: [], isSemanticSearching: false }),

  fetchPipelineStatus: async () => {
    try {
      const status = await apiClient.get<PipelineStatus>(API_ENDPOINTS.BOOKMARKS_CRAWL_STATUS);
      set({ pipelineStatus: status });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch pipeline status';
      console.warn('[BookMate] Pipeline status fetch failed:', message);

      // Single retry after 2s if we still don't have any status
      if (!get().pipelineStatus) {
        setTimeout(async () => {
          try {
            const status = await apiClient.get<PipelineStatus>(API_ENDPOINTS.BOOKMARKS_CRAWL_STATUS);
            set({ pipelineStatus: status });
          } catch (retryError) {
            console.warn('[BookMate] Pipeline status retry also failed:', retryError);
          }
        }, 2000);
      }
    }
  },

  retryFailedBookmarks: async () => {
    set({ isRetrying: true });
    try {
      await apiClient.post(API_ENDPOINTS.BOOKMARKS_CRAWL, { retryFailed: true });
      await get().fetchPipelineStatus();
    } catch (error) {
      console.error('[BookMate] Retry failed bookmarks error:', error);
    } finally {
      set({ isRetrying: false });
    }
  },
}));
