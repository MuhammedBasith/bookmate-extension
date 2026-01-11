import { handleMessage } from './messageHandler';
import { bookmarkService } from './bookmarkService';
import { syncService } from './syncService';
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

// Listen for bookmark changes to invalidate cache and trigger sync
function onBookmarkChange() {
  bookmarkService.invalidateCache();
  // Trigger debounced sync (waits 5 seconds after last change)
  syncService.triggerDebouncedSync();
}

chrome.bookmarks.onCreated.addListener(onBookmarkChange);
chrome.bookmarks.onRemoved.addListener(onBookmarkChange);
chrome.bookmarks.onChanged.addListener(onBookmarkChange);
chrome.bookmarks.onMoved.addListener(onBookmarkChange);

console.log('BookMate service worker initialized');
