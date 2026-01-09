import type {
  MessageRequest,
  MessageResponse,
  GetBookmarksByFolderRequest,
} from '../shared/types/messages';
import { bookmarkService } from './bookmarkService';

export async function handleMessage(message: MessageRequest): Promise<MessageResponse> {
  try {
    switch (message.type) {
      case 'GET_ALL_BOOKMARKS':
        return {
          type: 'BOOKMARKS_RESPONSE',
          data: await bookmarkService.getAllBookmarks(),
        };

      case 'GET_FOLDERS':
        return {
          type: 'FOLDERS_RESPONSE',
          data: await bookmarkService.getFolders(),
        };

      case 'GET_BOOKMARKS_BY_FOLDER':
        return {
          type: 'BOOKMARKS_RESPONSE',
          data: await bookmarkService.getBookmarksByFolder(
            (message as GetBookmarksByFolderRequest).folderId
          ),
        };

      default:
        return {
          type: 'ERROR',
          error: `Unknown message type: ${(message as { type: string }).type}`,
        };
    }
  } catch (error) {
    return {
      type: 'ERROR',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
