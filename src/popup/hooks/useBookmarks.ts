import { useEffect, useCallback } from 'react';
import { useBookmarkStore } from '../../store';
import { getAllBookmarks, getFolders } from '../../shared/services/chromeMessaging';

export function useBookmarks() {
  const {
    bookmarks,
    folders,
    isLoading,
    error,
    setBookmarks,
    setFolders,
    setLoading,
    setError,
  } = useBookmarkStore();

  const fetchBookmarks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [bookmarksData, foldersData] = await Promise.all([
        getAllBookmarks(),
        getFolders(),
      ]);

      setBookmarks(bookmarksData);
      setFolders(foldersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  }, [setBookmarks, setFolders, setLoading, setError]);

  // Fetch bookmarks on mount
  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  // Listen for bookmark updates from service worker
  useEffect(() => {
    const handleMessage = (message: { type: string }) => {
      if (message.type === 'BOOKMARKS_UPDATED') {
        fetchBookmarks();
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, [fetchBookmarks]);

  return {
    bookmarks,
    folders,
    isLoading,
    error,
    refetch: fetchBookmarks,
  };
}
