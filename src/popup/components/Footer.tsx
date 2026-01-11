import { useBookmarkStore } from '../../store';
import { SyncButton } from './SyncButton';

export function Footer() {
  const { searchResults, bookmarks, searchQuery } = useBookmarkStore();

  const count = searchQuery ? searchResults.length : bookmarks.length;
  const label = count === 1 ? 'bookmark' : 'bookmarks';

  return (
    <footer className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between">
      <p className="text-xs text-muted-foreground">
        {searchQuery ? (
          <>
            {count} {label} found
          </>
        ) : (
          <>
            {count} {label}
          </>
        )}
      </p>
      <SyncButton />
    </footer>
  );
}
