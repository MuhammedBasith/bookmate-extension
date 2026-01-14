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
import type { TabBundle, CreateBundleOptions } from './tabBundle';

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

// Tab Bundle Request Types
export interface GetTabBundlesRequest {
  type: 'GET_TAB_BUNDLES';
}

export interface CreateTabBundleRequest {
  type: 'CREATE_TAB_BUNDLE';
  options?: CreateBundleOptions;
}

export interface RestoreTabBundleRequest {
  type: 'RESTORE_TAB_BUNDLE';
  bundleId: string;
}

export interface DeleteTabBundleRequest {
  type: 'DELETE_TAB_BUNDLE';
  bundleId: string;
}

export interface OpenBundleTabRequest {
  type: 'OPEN_BUNDLE_TAB';
  tabId: string;
}

export type TabBundleRequest =
  | GetTabBundlesRequest
  | CreateTabBundleRequest
  | RestoreTabBundleRequest
  | DeleteTabBundleRequest
  | OpenBundleTabRequest;

export type MessageRequest =
  | GetBookmarksRequest
  | GetFoldersRequest
  | GetBookmarksByFolderRequest
  | AuthRequest
  | SyncMessageRequest
  | TabBundleRequest;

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

// Tab Bundle Response Types
export interface TabBundlesResponse {
  type: 'TAB_BUNDLES_RESPONSE';
  data: TabBundle[];
}

export interface TabBundleCreatedResponse {
  type: 'TAB_BUNDLE_CREATED';
  data: TabBundle;
}

export interface TabBundleSuccessResponse {
  type: 'TAB_BUNDLE_SUCCESS';
}

export type TabBundleResponse =
  | TabBundlesResponse
  | TabBundleCreatedResponse
  | TabBundleSuccessResponse;

export type MessageResponse =
  | BookmarksResponse
  | FoldersResponse
  | ErrorResponse
  | AuthResponse
  | SyncMessageResponse
  | TabBundleResponse;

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
