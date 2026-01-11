import type { FlattenedBookmark, BookmarkFolder } from './bookmark';
import type {
  AuthRequest,
  AuthResponse,
  AuthLoginRequest,
  AuthLogoutRequest,
  AuthGetStateRequest,
  AuthRefreshRequest,
} from './auth';
import type {
  SyncMessageRequest,
  SyncMessageResponse,
  SyncTriggerRequest,
  SyncStatusRequest,
} from './sync';

// Re-export auth types for convenience
export type {
  AuthRequest,
  AuthResponse,
  AuthLoginRequest,
  AuthLogoutRequest,
  AuthGetStateRequest,
  AuthRefreshRequest,
};

// Re-export sync types for convenience
export type { SyncMessageRequest, SyncMessageResponse, SyncTriggerRequest, SyncStatusRequest };

// Request types
export interface GetBookmarksRequest {
  type: 'GET_ALL_BOOKMARKS';
}

export interface GetFoldersRequest {
  type: 'GET_FOLDERS';
}

export interface GetBookmarksByFolderRequest {
  type: 'GET_BOOKMARKS_BY_FOLDER';
  folderId: string;
}

export type MessageRequest =
  | GetBookmarksRequest
  | GetFoldersRequest
  | GetBookmarksByFolderRequest
  | AuthRequest
  | SyncMessageRequest;

// Response types
export interface BookmarksResponse {
  type: 'BOOKMARKS_RESPONSE';
  data: FlattenedBookmark[];
}

export interface FoldersResponse {
  type: 'FOLDERS_RESPONSE';
  data: BookmarkFolder[];
}

export interface ErrorResponse {
  type: 'ERROR';
  error: string;
}

export type MessageResponse =
  | BookmarksResponse
  | FoldersResponse
  | ErrorResponse
  | AuthResponse
  | SyncMessageResponse;

// Event types (background -> popup)
export interface BookmarksUpdatedEvent {
  type: 'BOOKMARKS_UPDATED';
}

export interface AuthStateChangedEvent {
  type: 'AUTH_STATE_CHANGED';
}

export interface SyncStateChangedEvent {
  type: 'SYNC_STATE_CHANGED';
}
