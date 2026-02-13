import { useEffect } from 'react';
import { useSyncStore } from '../../store/syncStore';
import { useAuthStore } from '../../store/authStore';

export function SyncButton() {
  const { isAuthenticated } = useAuthStore();
  const { isSyncing, lastSyncedAt, error, syncBookmarks, loadLastSynced, clearError } =
    useSyncStore();

  // Load last synced time on mount (without overwriting isSyncing)
  useEffect(() => {
    if (isAuthenticated) {
      loadLastSynced();
    }
  }, [isAuthenticated, loadLastSynced]);

  // Don't show if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // Format last synced time
  const formatLastSynced = (isoDate: string | null): string => {
    if (!isoDate) return 'Never synced';

    const date = new Date(isoDate);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const handleSync = () => {
    if (!isSyncing) {
      syncBookmarks('full');
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Error display */}
      {error && (
        <span
          className="text-xs text-red-500 truncate max-w-[100px] cursor-pointer"
          title={error}
          onClick={clearError}
        >
          Sync failed
        </span>
      )}

      {/* Last synced time */}
      {!error && lastSyncedAt && (
        <span className="text-xs text-muted-foreground" title={`Last synced: ${lastSyncedAt}`}>
          {formatLastSynced(lastSyncedAt)}
        </span>
      )}

      {/* Sync button */}
      <button
        onClick={handleSync}
        disabled={isSyncing}
        className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title={isSyncing ? 'Syncing...' : 'Sync bookmarks to cloud'}
      >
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
          className={isSyncing ? 'animate-spin' : ''}
        >
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
        {isSyncing ? 'Syncing' : 'Sync'}
      </button>
    </div>
  );
}
