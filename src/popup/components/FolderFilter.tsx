import { useState, useRef, useEffect } from 'react';
import { useBookmarkStore } from '../../store';
import { cn } from '../../shared/utils/cn';

export function FolderFilter() {
  const { folders, selectedFolderId, setSelectedFolder } = useBookmarkStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);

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
    <div ref={dropdownRef} className="relative px-5 pb-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl',
          'bg-card/80 backdrop-blur-sm shadow-soft border border-black/[0.04]',
          'text-xs',
          'transition-all duration-150',
          isOpen && 'ring-2 ring-primary/10 border-primary/20'
        )}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
        <span className="flex-1 text-left truncate text-foreground">
          {selectedFolder ? selectedFolder.title : 'All Folders'}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn('text-muted-foreground/40 transition-transform duration-200', isOpen && 'rotate-180')}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-5 right-5 top-full mt-1.5 z-50 bg-card/95 backdrop-blur-md rounded-xl shadow-soft-lg border border-black/[0.06] max-h-64 overflow-hidden animate-fade-in">
          <div className="overflow-y-auto max-h-64 py-1.5">
            <button
              onClick={() => handleSelect(null)}
              className={cn(
                'flex items-center gap-2.5 w-full px-3.5 py-2 text-xs text-left',
                'hover:bg-muted/40 transition-colors',
                !selectedFolderId && 'bg-primary/5'
              )}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
              </svg>
              <span className="flex-1 text-foreground">All Folders</span>
              {!selectedFolderId && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>

            <div className="h-px bg-border/40 mx-3.5 my-1" />

            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => handleSelect(folder.id)}
                className={cn(
                  'flex items-center gap-2.5 w-full py-2 pr-3.5 text-xs text-left',
                  'hover:bg-muted/40 transition-colors',
                  selectedFolderId === folder.id && 'bg-primary/5'
                )}
                style={{ paddingLeft: `${14 + folder.depth * 10}px` }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/50 flex-shrink-0">
                  <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                </svg>
                <span className="truncate flex-1 text-foreground">{folder.title}</span>
                <span className="text-[10px] text-muted-foreground/50 tabular-nums">
                  {folder.bookmarkCount}
                </span>
                {selectedFolderId === folder.id && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary flex-shrink-0">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
