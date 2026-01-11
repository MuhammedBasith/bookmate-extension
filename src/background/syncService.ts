import { API_URL, API_ENDPOINTS } from '../shared/constants/api';
import { AUTH_STORAGE_KEY } from '../shared/types/auth';
import type { AuthState } from '../shared/types/auth';
import type {
  SyncRequest,
  SyncResponse,
  SyncState,
  SyncMode,
  SyncBookmark,
  SyncFolder,
} from '../shared/types/sync';
import { SYNC_STATE_KEY } from '../shared/types/sync';
import type { FlattenedBookmark, BookmarkFolder } from '../shared/types/bookmark';
import { bookmarkService } from './bookmarkService';

// Debounce timer for incremental syncs
let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const SYNC_DEBOUNCE_MS = 5000; // Wait 5 seconds after last change before syncing

/**
 * Get the current JWT from storage
 */
async function getJwt(): Promise<string | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get([AUTH_STORAGE_KEY], (result) => {
      const authState: AuthState | undefined = result[AUTH_STORAGE_KEY];
      if (authState && authState.expiresAt > Date.now()) {
        resolve(authState.jwt);
      } else {
        resolve(null);
      }
    });
  });
}

/**
 * Get the current sync state from storage
 */
async function getSyncState(): Promise<SyncState> {
  return new Promise((resolve) => {
    chrome.storage.local.get([SYNC_STATE_KEY], (result) => {
      resolve(
        result[SYNC_STATE_KEY] || {
          isSyncing: false,
          lastSyncedAt: null,
          error: null,
          stats: null,
        }
      );
    });
  });
}

/**
 * Update sync state in storage
 */
async function updateSyncState(state: Partial<SyncState>): Promise<void> {
  const currentState = await getSyncState();
  const newState = { ...currentState, ...state };
  return new Promise((resolve) => {
    chrome.storage.local.set({ [SYNC_STATE_KEY]: newState }, resolve);
  });
}

/**
 * Convert FlattenedBookmark to SyncBookmark format
 */
function toSyncBookmark(bookmark: FlattenedBookmark): SyncBookmark {
  return {
    id: bookmark.id,
    title: bookmark.title,
    url: bookmark.url,
    folderId: bookmark.folderId,
    folderPath: bookmark.folderPath,
    ancestorIds: bookmark.ancestorIds,
    dateAdded: bookmark.dateAdded,
  };
}

/**
 * Convert BookmarkFolder to SyncFolder format
 */
function toSyncFolder(folder: BookmarkFolder): SyncFolder {
  return {
    id: folder.id,
    title: folder.title,
    parentId: folder.parentId,
    path: folder.path,
    depth: folder.depth,
    bookmarkCount: folder.bookmarkCount,
  };
}

/**
 * Sync bookmarks to the backend server
 */
export async function syncBookmarks(mode: SyncMode = 'full'): Promise<SyncResponse> {
  // Check if authenticated
  const jwt = await getJwt();
  if (!jwt) {
    throw new Error('Not authenticated. Please sign in to sync bookmarks.');
  }

  // Mark as syncing
  await updateSyncState({ isSyncing: true, error: null });

  try {
    // Get all bookmarks and folders from Chrome
    const bookmarks = await bookmarkService.getAllBookmarks();
    const folders = await bookmarkService.getFolders();

    // Prepare sync request
    const syncRequest: SyncRequest = {
      bookmarks: bookmarks.map(toSyncBookmark),
      folders: folders.map(toSyncFolder),
      syncMode: mode,
    };

    // Send to backend
    const response = await fetch(`${API_URL}${API_ENDPOINTS.BOOKMARKS_SYNC}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(syncRequest),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Sync failed: ${response.status}`);
    }

    const syncResponse: SyncResponse = await response.json();

    // Update sync state with success
    await updateSyncState({
      isSyncing: false,
      lastSyncedAt: syncResponse.syncedAt,
      error: null,
      stats: syncResponse.stats,
    });

    console.log('Sync completed:', syncResponse.stats);
    return syncResponse;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Sync failed';

    // Update sync state with error
    await updateSyncState({
      isSyncing: false,
      error: errorMessage,
    });

    throw error;
  }
}

/**
 * Trigger a debounced incremental sync
 * Used when bookmarks change to avoid syncing on every single change
 */
export function triggerDebouncedSync(): void {
  // Clear existing timer
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
  }

  // Set new timer
  syncDebounceTimer = setTimeout(async () => {
    try {
      // Check if user is authenticated before syncing
      const jwt = await getJwt();
      if (jwt) {
        await syncBookmarks('incremental');
      }
    } catch (error) {
      console.error('Auto-sync failed:', error);
    }
  }, SYNC_DEBOUNCE_MS);
}

/**
 * Get current sync status
 */
export async function getSyncStatus(): Promise<SyncState> {
  return getSyncState();
}

/**
 * Perform initial sync after login
 */
export async function initialSync(): Promise<SyncResponse | null> {
  try {
    const jwt = await getJwt();
    if (!jwt) {
      return null;
    }
    return await syncBookmarks('full');
  } catch (error) {
    console.error('Initial sync failed:', error);
    return null;
  }
}

export const syncService = {
  syncBookmarks,
  triggerDebouncedSync,
  getSyncStatus,
  initialSync,
};
