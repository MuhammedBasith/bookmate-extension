import { useBookmarkStore } from '../../store';
import { usePipelineStore } from '../../store/pipelineStore';
import { useAuthStore } from '../../store/authStore';
import { SyncButton } from './SyncButton';

function PipelineIndicator() {
  const { pipelineStatus, isRetrying, retryFailedBookmarks, isReEmbedding, reEmbed } = usePipelineStore();
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !pipelineStatus) return null;

  const { completed, total, failed, isRunning } = pipelineStatus;

  return (
    <span className="flex items-center gap-1.5">
      {/* Processing state — only show when the pipeline is actively running */}
      {isRunning && (
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          AI indexing{total > 0 ? ` (${completed}/${total})` : '...'}
        </span>
      )}

      {/* Ready state — pipeline not running and we have indexed bookmarks */}
      {completed > 0 && !isRunning && (
        <span className="flex items-center gap-1 text-[10px] text-green-600">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          AI: {completed} indexed
        </span>
      )}

      {/* Failed count + retry button */}
      {failed > 0 && !isRunning && (
        <button
          onClick={retryFailedBookmarks}
          disabled={isRetrying}
          className="flex items-center gap-1 text-[10px] text-red-500 hover:text-red-600 transition-colors disabled:opacity-50"
          title={`${failed} bookmark${failed === 1 ? '' : 's'} failed to process. Click to retry.`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          {failed} failed
          {isRetrying ? (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          )}
        </button>
      )}

      {/* Temp: Re-embed button */}
      {!isRunning && completed > 0 && (
        <button
          onClick={reEmbed}
          disabled={isReEmbedding}
          className="flex items-center gap-1 text-[10px] text-orange-500 hover:text-orange-600 transition-colors disabled:opacity-50"
          title="Re-embed all bookmarks with OpenAI"
        >
          {isReEmbedding ? (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          )}
          re-embed
        </button>
      )}
    </span>
  );
}

export function Footer() {
  const { searchResults, bookmarks, searchQuery } = useBookmarkStore();
  const { searchMode, semanticResults } = usePipelineStore();

  const isSemanticMode = searchMode === 'semantic';
  const hasQuery = searchQuery.trim().length > 0;
  const count = isSemanticMode
    ? (hasQuery ? semanticResults.length : bookmarks.length)
    : searchQuery
      ? searchResults.length
      : bookmarks.length;
  const label = count === 1 ? 'bookmark' : 'bookmarks';

  return (
    <footer className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <p className="text-xs text-muted-foreground">
          {hasQuery ? (
            <>
              {count} {label} found
            </>
          ) : (
            <>
              {count} {label}
            </>
          )}
        </p>
        <PipelineIndicator />
      </div>
      <SyncButton />
    </footer>
  );
}
