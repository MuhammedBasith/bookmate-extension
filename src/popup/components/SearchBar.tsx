import { useRef, useEffect } from 'react';
import { useSearch } from '../hooks/useSearch';
import { useSemanticSearch } from '../hooks/useSemanticSearch';
import { useAuthStore } from '../../store/authStore';
import { usePipelineStore } from '../../store/pipelineStore';
import { cn } from '../../shared/utils/cn';

export function SearchBar() {
  const { searchQuery, setSearchQuery, isSearching } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  const { isAuthenticated } = useAuthStore();
  const { searchMode, setSearchMode, pipelineStatus, isSemanticSearching, clearSemanticResults } = usePipelineStore();

  const { search: semanticSearch } = useSemanticSearch();

  const isPipelineReady = pipelineStatus && pipelineStatus.completed > 0;
  const showToggle = isAuthenticated && isPipelineReady;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleClear = () => {
    setSearchQuery('');
    if (searchMode === 'semantic') clearSemanticResults();
    inputRef.current?.focus();
  };

  const handleToggleMode = () => {
    const newMode = searchMode === 'text' ? 'semantic' : 'text';
    setSearchMode(newMode);
    // Clear query and semantic results when switching modes
    setSearchQuery('');
    clearSemanticResults();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchMode === 'semantic') {
      e.preventDefault();
      semanticSearch();
    }
  };

  const isBusy = searchMode === 'semantic' ? isSemanticSearching : isSearching;
  const placeholder = searchMode === 'semantic'
    ? 'Ask anything... press Enter to search'
    : 'Search bookmarks...';

  return (
    <div className="relative">
      {/* Left icon — search or sparkle toggle */}
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10">
        {showToggle ? (
          <button
            onClick={handleToggleMode}
            className={cn(
              'flex items-center justify-center w-6 h-6 rounded-lg transition-all duration-200',
              searchMode === 'semantic'
                ? 'text-purple-500 bg-purple-100 hover:bg-purple-200'
                : 'text-primary bg-primary/10 hover:bg-primary/20'
            )}
            title={searchMode === 'semantic' ? 'Switch to text search' : 'Switch to AI search'}
          >
            {searchMode === 'semantic' ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            )}
          </button>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        )}
      </div>

      <input
        ref={inputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'w-full h-10 pl-10 pr-9 rounded-xl',
          'bg-card/80 backdrop-blur-sm shadow-soft border border-black/[0.04]',
          'text-xs text-foreground placeholder:text-muted-foreground/40',
          'focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/20',
          'transition-all duration-150',
          searchMode === 'semantic' && 'focus:ring-purple-500/10 focus:border-purple-500/20'
        )}
      />

      <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
        {isBusy ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cn('animate-spin', searchMode === 'semantic' ? 'text-purple-500' : 'text-primary')}>
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : searchQuery ? (
          <button
            onClick={handleClear}
            className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground/40 hover:text-muted-foreground transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        ) : null}
      </div>
    </div>
  );
}
