import { create } from 'zustand';
import type { SyncState, SyncMode, SyncMessageResponse } from '../shared/types/sync';

interface SyncStore extends SyncState {
  // Actions
  syncBookmarks: (mode?: SyncMode) => Promise<void>;
  getSyncStatus: () => Promise<void>;
  loadLastSynced: () => Promise<void>;
  clearError: () => void;
}

/**
 * Send message to background service worker
 */
async function sendSyncMessage(
  type: string,
  mode?: SyncMode
): Promise<SyncMessageResponse> {
  return new Promise((resolve, reject) => {
    const message = mode ? { type, mode } : { type };
    chrome.runtime.sendMessage(message, (response: SyncMessageResponse) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

export const useSyncStore = create<SyncStore>((set) => ({
  // Initial state
  isSyncing: false,
  lastSyncedAt: null,
  error: null,
  stats: null,

  // Sync bookmarks action
  syncBookmarks: async (mode: SyncMode = 'full') => {
    set({ isSyncing: true, error: null });

    try {
      const response = await sendSyncMessage('SYNC_BOOKMARKS', mode);

      if (response.type === 'SYNC_ERROR') {
        set({
          isSyncing: false,
          error: response.error,
        });
        return;
      }

      if (response.type === 'SYNC_SUCCESS') {
        set({
          isSyncing: false,
          lastSyncedAt: response.data.syncedAt,
          stats: response.data.stats,
          error: null,
        });
      }
    } catch (error) {
      set({
        isSyncing: false,
        error: error instanceof Error ? error.message : 'Sync failed',
      });
    }
  },

  // Get sync status
  getSyncStatus: async () => {
    try {
      const response = await sendSyncMessage('SYNC_GET_STATUS');

      if (response.type === 'SYNC_STATUS') {
        set({
          isSyncing: response.data.isSyncing,
          lastSyncedAt: response.data.lastSyncedAt,
          stats: response.data.stats,
          error: response.data.error,
        });
      }
    } catch (error) {
      // Silently fail on status check
      console.error('Failed to get sync status:', error);
    }
  },

  // Load only lastSyncedAt from background storage (without overwriting isSyncing)
  loadLastSynced: async () => {
    try {
      const response = await sendSyncMessage('SYNC_GET_STATUS');

      if (response.type === 'SYNC_STATUS') {
        set({
          lastSyncedAt: response.data.lastSyncedAt,
          stats: response.data.stats,
        });
      }
    } catch {
      // Silently fail
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));
