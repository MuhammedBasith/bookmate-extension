import { useEffect, useState } from 'react';
import { useBookmarks } from './hooks/useBookmarks';
import { SearchBar, FolderFilter, BookmarkList, Footer, AuthButton } from './components';
import { TabBundler } from './components/TabBundler';
import { useAuthStore } from '../store/authStore';
import { cn } from '../shared/utils/cn';
import './styles/index.css';

type TabView = 'bookmarks' | 'sessions';

export function App() {
  const [activeTab, setActiveTab] = useState<TabView>('bookmarks');

  // Initialize bookmark fetching
  useBookmarks();

  // Initialize auth state check
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="w-[400px] h-[600px] bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="p-4 pb-0 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary"
            >
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
            BookMate
          </h1>
          <AuthButton />
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-t-md transition-colors',
              activeTab === 'bookmarks'
                ? 'bg-background text-foreground border-t border-x border-border -mb-px'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <span className="flex items-center justify-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              Bookmarks
            </span>
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-t-md transition-colors',
              activeTab === 'sessions'
                ? 'bg-background text-foreground border-t border-x border-border -mb-px'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <span className="flex items-center justify-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              Sessions
            </span>
          </button>
        </div>
      </header>

      {/* Content based on active tab */}
      {activeTab === 'bookmarks' ? (
        <>
          {/* Search Bar */}
          <div className="px-4 py-3 border-b border-border">
            <SearchBar />
          </div>

          {/* Folder Filter */}
          <FolderFilter />

          {/* Bookmark List */}
          <BookmarkList />

          {/* Footer */}
          <Footer />
        </>
      ) : (
        <TabBundler />
      )}
    </div>
  );
}
