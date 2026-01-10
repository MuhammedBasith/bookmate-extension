import type {
  MessageRequest,
  MessageResponse,
  BookmarksResponse,
  FoldersResponse,
} from '../types/messages';
import type { FlattenedBookmark, BookmarkFolder } from '../types/bookmark';
import type {
  AuthState,
  AuthLoginResponse,
  AuthLogoutResponse,
  AuthStateResponse,
} from '../types/auth';

/**
 * Type-safe wrapper for Chrome runtime messaging
 */
async function sendMessage<T extends MessageResponse>(
  message: MessageRequest
): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: T) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (response?.type === 'ERROR') {
        reject(new Error((response as { error: string }).error));
        return;
      }
      resolve(response);
    });
  });
}

// Bookmark messaging
export async function getAllBookmarks(): Promise<FlattenedBookmark[]> {
  const response = await sendMessage<BookmarksResponse>({
    type: 'GET_ALL_BOOKMARKS',
  });
  return response.data;
}

export async function getFolders(): Promise<BookmarkFolder[]> {
  const response = await sendMessage<FoldersResponse>({
    type: 'GET_FOLDERS',
  });
  return response.data;
}

export async function getBookmarksByFolder(
  folderId: string
): Promise<FlattenedBookmark[]> {
  const response = await sendMessage<BookmarksResponse>({
    type: 'GET_BOOKMARKS_BY_FOLDER',
    folderId,
  });
  return response.data;
}

// Auth messaging
export async function authLogin(): Promise<AuthState> {
  const response = await sendMessage<AuthLoginResponse>({
    type: 'AUTH_LOGIN',
  });
  if (response.type === 'AUTH_LOGIN_RESPONSE' && response.success) {
    return response.data;
  }
  throw new Error('Login failed');
}

export async function authLogout(): Promise<void> {
  const response = await sendMessage<AuthLogoutResponse>({
    type: 'AUTH_LOGOUT',
  });
  if (response.type !== 'AUTH_LOGOUT_RESPONSE') {
    throw new Error('Logout failed');
  }
}

export async function authGetState(): Promise<AuthState | null> {
  const response = await sendMessage<AuthStateResponse>({
    type: 'AUTH_GET_STATE',
  });
  if (response.type === 'AUTH_STATE_RESPONSE') {
    return response.data;
  }
  return null;
}

export async function authRefresh(): Promise<AuthState> {
  const response = await sendMessage<AuthLoginResponse>({
    type: 'AUTH_REFRESH',
  });
  if (response.type === 'AUTH_LOGIN_RESPONSE' && response.success) {
    return response.data;
  }
  throw new Error('Token refresh failed');
}
