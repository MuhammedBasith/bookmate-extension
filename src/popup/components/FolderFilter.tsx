import { useState, useRef, useEffect } from 'react';
import { useBookmarkStore } from '../../store';
import { cn } from '../../shared/utils/cn';

export function FolderFilter() {
  const { folders, selectedFolderId, setSelectedFolder } = useBookmarkStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (folderId: string | null) => {
    setSelectedFolder(folderId);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative px-4 py-2 border-b border-border">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 w-full px-3 py-1.5 rounded-md',
          'text-sm text-muted-foreground hover:text-foreground',
          'hover:bg-accent transition-colors'
        )}
      >
        {/* Folder Icon */}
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
          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
        <span className="flex-1 text-left truncate">
          {selectedFolder ? selectedFolder.title : 'All Folders'}
        </span>
        {/* Chevron */}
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
          className={cn('transition-transform', isOpen && 'rotate-180')}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute left-4 right-4 top-full mt-1 z-50 bg-background border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto animate-slide-down">
          {/* All Folders option */}
          <button
            onClick={() => handleSelect(null)}
            className={cn(
              'flex items-center gap-2 w-full px-3 py-2 text-sm text-left',
              'hover:bg-accent transition-colors',
              !selectedFolderId && 'bg-accent text-accent-foreground'
            )}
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
            >
              <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
            </svg>
            All Folders
          </button>

          {/* Folder list */}
          {folders.map((folder) => (
            <button
              key={folder.id}
              onClick={() => handleSelect(folder.id)}
              className={cn(
                'flex items-center gap-2 w-full px-3 py-2 text-sm text-left',
                'hover:bg-accent transition-colors',
                selectedFolderId === folder.id && 'bg-accent text-accent-foreground'
              )}
              style={{ paddingLeft: `${12 + folder.depth * 12}px` }}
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
                className="flex-shrink-0"
              >
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
              </svg>
              <span className="truncate">{folder.title}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {folder.bookmarkCount}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
