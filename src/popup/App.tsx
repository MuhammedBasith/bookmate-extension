import { useEffect, useState } from 'react';
import { useBookmarks } from './hooks/useBookmarks';
import { SearchBar, FolderFilter, BookmarkList, Footer, AuthButton } from './components';
import { TabBundler } from './components/TabBundler';
import { useAuthStore } from '../store/authStore';
import { usePipelineStore } from '../store/pipelineStore';
import { cn } from '../shared/utils/cn';
import './styles/index.css';

type TabView = 'bookmarks' | 'sessions';

export function App() {
  const [activeTab, setActiveTab] = useState<TabView>('bookmarks');

  useBookmarks();

  const { checkAuth, isAuthenticated } = useAuthStore();
  const { fetchPipelineStatus } = usePipelineStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Fetch pipeline status once auth is confirmed, poll while running
  useEffect(() => {
    if (!isAuthenticated) return;

    fetchPipelineStatus();

    const interval = setInterval(() => {
      const status = usePipelineStore.getState().pipelineStatus;
      if (status?.isRunning) {
        fetchPipelineStatus();
      }
    }, 10_000);

    return () => clearInterval(interval);
  }, [isAuthenticated, fetchPipelineStatus]);

  return (
    <div className="w-[400px] h-[600px] bg-gradient-to-b from-background to-background/95 flex flex-col overflow-hidden">
      {/* Soft inner glow to ease the hard browser edge */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/40 to-transparent" />
        <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/[0.03]" />
      </div>

      {/* Header */}
      <header className="relative px-5 pt-5 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-soft">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
            </div>
            <span className="text-[15px] font-semibold text-foreground tracking-tight">BookMate</span>
          </div>
          <AuthButton />
        </div>

        {/* Tab Navigation */}
        <div className="bg-card/80 backdrop-blur-sm rounded-full p-1 shadow-soft border border-black/[0.04]">
          <div className="flex">
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full text-xs font-medium',
                'transition-all duration-200',
                activeTab === 'bookmarks'
                  ? 'bg-primary text-white shadow-soft'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              Bookmarks
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full text-xs font-medium',
                'transition-all duration-200',
                activeTab === 'sessions'
                  ? 'bg-primary text-white shadow-soft'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              Sessions
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative flex-1 flex flex-col overflow-hidden">
        {activeTab === 'bookmarks' ? (
          <>
            <div className="px-5 pb-3">
              <SearchBar />
            </div>
            <FolderFilter />
            <BookmarkList />
            <Footer />
          </>
        ) : (
          <TabBundler />
        )}
      </div>
    </div>
  );
}
