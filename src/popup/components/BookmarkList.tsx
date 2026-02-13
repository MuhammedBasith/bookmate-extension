import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useBookmarkStore } from '../../store';
import { usePipelineStore } from '../../store/pipelineStore';
import { BookmarkItem } from './BookmarkItem';
import { EmptyState } from './EmptyState';
import type { FlattenedBookmark, SemanticBookmark } from '../../shared/types/bookmark';

/** Adapt a SemanticBookmark to a FlattenedBookmark for BookmarkItem */
function toFlattenedBookmark(sb: SemanticBookmark): FlattenedBookmark {
  return {
    id: sb.chromeId || sb.id,
    title: sb.title,
    url: sb.url,
    folderId: '',
    folderPath: sb.folderPath ?? '',
    ancestorIds: [],
    dateAdded: sb.dateAdded ? new Date(sb.dateAdded).getTime() : 0,
  };
}

export function BookmarkList() {
  const { searchResults, searchQuery, isLoading, error, bookmarks } = useBookmarkStore();
  const { searchMode, semanticResults, isSemanticSearching } = usePipelineStore();
  const parentRef = useRef<HTMLDivElement>(null);

  const isSemanticMode = searchMode === 'semantic';
  const items = isSemanticMode ? semanticResults : searchResults;
  const itemHeight = isSemanticMode && semanticResults.some((r) => r.summary) ? 72 : 56;

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan: 5,
  });

  // Loading state
  if (!isSemanticMode && isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  // Semantic searching state
  if (isSemanticMode && isSemanticSearching && searchQuery) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Searching with AI...</p>
        </div>
      </div>
    );
  }

  // Error state (text mode only)
  if (!isSemanticMode && error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-red-500"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
          </div>
          <p className="text-sm text-foreground font-medium">Failed to load bookmarks</p>
          <p className="text-xs text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  // No bookmarks at all (text mode)
  if (!isSemanticMode && bookmarks.length === 0) {
    return <EmptyState type="no-bookmarks" />;
  }

  // Empty results
  if (items.length === 0 && searchQuery) {
    if (isSemanticMode) {
      return (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="flex flex-col items-center gap-3 text-center max-w-[280px]">
            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
            </div>
            <p className="text-sm text-foreground font-medium">No semantic results</p>
            <p className="text-xs text-muted-foreground">
              Try different words — AI search understands meaning, not just keywords.
            </p>
          </div>
        </div>
      );
    }
    return <EmptyState type="no-results" query={searchQuery} />;
  }

  // Semantic mode with no query — show prompt
  if (isSemanticMode && !searchQuery) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3 text-center max-w-[280px]">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
          </div>
          <p className="text-sm text-foreground font-medium">AI Search</p>
          <p className="text-xs text-muted-foreground">
            Describe what you're looking for in natural language. Try "that css utility framework" or "react state management article".
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={parentRef} className="flex-1 overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          if (isSemanticMode) {
            const result = semanticResults[virtualItem.index];
            const bookmark = toFlattenedBookmark(result);
            return (
              <div
                key={virtualItem.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualItem.size}px`,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <BookmarkItem
                  bookmark={bookmark}
                  searchQuery={searchQuery}
                  summary={result.summary}
                  similarity={result.similarity}
                />
              </div>
            );
          }

          const bookmark = searchResults[virtualItem.index];
          return (
            <div
              key={virtualItem.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <BookmarkItem bookmark={bookmark} searchQuery={searchQuery} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
