import type {
  MessageRequest,
  MessageResponse,
  BookmarksResponse,
  FoldersResponse,
} from '../types/messages';
import type { FlattenedBookmark, BookmarkFolder } from '../types/bookmark';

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
