// Types matching the OpenAPI spec for /bookmarks/sync endpoint

// Request types - what we send to the server
export interface SyncBookmark {
  id: string; // Chrome's internal bookmark ID
  title: string;
  url: string;
  folderId: string; // Chrome ID of containing folder
  folderPath: string;
  ancestorIds: string[];
  dateAdded: number; // Unix timestamp (ms)
}

export interface SyncFolder {
  id: string; // Chrome's internal folder ID
  title: string;
  parentId: string | null;
  path: string;
  depth: number;
  bookmarkCount: number;
}

export type SyncMode = 'full' | 'incremental';

export interface SyncRequest {
  bookmarks: SyncBookmark[];
  folders: SyncFolder[];
  syncMode: SyncMode;
}

// Response types - what we get from the server
export interface SyncStats {
  bookmarksCreated: number;
  bookmarksUpdated: number;
  bookmarksDeleted: number;
  foldersCreated: number;
  foldersUpdated: number;
  foldersDeleted: number;
}

export interface SyncResponse {
  success: boolean;
  stats: SyncStats;
  syncedAt: string; // ISO timestamp
}

// Sync state for UI
export interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  stats: SyncStats | null;
}

// Message types for sync
export interface SyncTriggerRequest {
  type: 'SYNC_BOOKMARKS';
  mode: SyncMode;
}

export interface SyncStatusRequest {
  type: 'SYNC_GET_STATUS';
}

export type SyncMessageRequest = SyncTriggerRequest | SyncStatusRequest;

export interface SyncSuccessResponse {
  type: 'SYNC_SUCCESS';
  data: SyncResponse;
}

export interface SyncStatusResponse {
  type: 'SYNC_STATUS';
  data: SyncState;
}

export interface SyncErrorResponse {
  type: 'SYNC_ERROR';
  error: string;
}

export type SyncMessageResponse =
  | SyncSuccessResponse
  | SyncStatusResponse
  | SyncErrorResponse;

// Storage key for sync state
export const SYNC_STATE_KEY = 'bookmate_sync_state';
