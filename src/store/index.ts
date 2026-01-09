import { create } from 'zustand';
import type { FlattenedBookmark, BookmarkFolder } from '../shared/types/bookmark';

interface BookmarkStore {
  // Bookmark state
  bookmarks: FlattenedBookmark[];
  folders: BookmarkFolder[];
  isLoading: boolean;
  error: string | null;

  // Search state
  searchQuery: string;
  searchResults: FlattenedBookmark[];
  isSearching: boolean;

  // Filter state
  selectedFolderId: string | null;

  // Actions
  setBookmarks: (bookmarks: FlattenedBookmark[]) => void;
  setFolders: (folders: BookmarkFolder[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: FlattenedBookmark[]) => void;
  setIsSearching: (searching: boolean) => void;
  setSelectedFolder: (folderId: string | null) => void;
  clearSearch: () => void;
  reset: () => void;
}

const initialState = {
  bookmarks: [],
  folders: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  selectedFolderId: null,
};

export const useBookmarkStore = create<BookmarkStore>((set) => ({
  ...initialState,

  setBookmarks: (bookmarks) => set({ bookmarks }),
  setFolders: (folders) => set({ folders }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setSearchQuery: (searchQuery) => set({ searchQuery, isSearching: true }),
  setSearchResults: (searchResults) => set({ searchResults, isSearching: false }),
  setIsSearching: (isSearching) => set({ isSearching }),
  setSelectedFolder: (selectedFolderId) => set({ selectedFolderId }),
  clearSearch: () => set({ searchQuery: '', searchResults: [], isSearching: false }),
  reset: () => set(initialState),
}));
