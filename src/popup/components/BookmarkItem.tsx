import type { FlattenedBookmark } from '../../shared/types/bookmark';
import { getFaviconUrl } from '../../shared/utils/urlUtils';
import { highlightMatches } from '../../shared/utils/searchUtils';
import { cn } from '../../shared/utils/cn';

interface BookmarkItemProps {
  bookmark: FlattenedBookmark;
  searchQuery: string;
}

export function BookmarkItem({ bookmark, searchQuery }: BookmarkItemProps) {
  const handleClick = () => {
    chrome.tabs.create({ url: bookmark.url });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5',
        'hover:bg-accent cursor-pointer',
        'transition-colors duration-150',
        'focus:outline-none focus:bg-accent'
      )}
    >
      {/* Favicon */}
      <img
        src={getFaviconUrl(bookmark.url)}
        alt=""
        width={16}
        height={16}
        className="flex-shrink-0 rounded"
        loading="lazy"
        onError={(e) => {
          (e.target as HTMLImageElement).src = getFaviconUrl('example.com');
        }}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium text-foreground truncate"
          dangerouslySetInnerHTML={{
            __html: highlightMatches(bookmark.title, searchQuery),
          }}
        />
        <p className="text-xs text-muted-foreground truncate">{bookmark.folderPath}</p>
      </div>

      {/* External link icon (shown on hover via CSS) */}
      <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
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
          className="text-muted-foreground"
        >
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" x2="21" y1="14" y2="3" />
        </svg>
      </div>
    </div>
  );
}
