import { handleMessage } from './messageHandler';
import { bookmarkService } from './bookmarkService';
import type { MessageRequest } from '../shared/types/messages';

// Listen for messages from popup
chrome.runtime.onMessage.addListener(
  (
    message: MessageRequest,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void
  ) => {
    handleMessage(message)
      .then(sendResponse)
      .catch((error) => {
        console.error('Message handler error:', error);
        sendResponse({ type: 'ERROR', error: error.message });
      });

    return true; // Indicates async response
  }
);

// Listen for bookmark changes to invalidate cache
chrome.bookmarks.onCreated.addListener(() => bookmarkService.invalidateCache());
chrome.bookmarks.onRemoved.addListener(() => bookmarkService.invalidateCache());
chrome.bookmarks.onChanged.addListener(() => bookmarkService.invalidateCache());
chrome.bookmarks.onMoved.addListener(() => bookmarkService.invalidateCache());

console.log('BookmarkBrain service worker initialized');
