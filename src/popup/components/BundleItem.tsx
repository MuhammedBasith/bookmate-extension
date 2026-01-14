import { useState } from 'react';
import type { TabBundle } from '../../shared/types/tabBundle';
import { useTabBundleStore } from '../../store/tabBundleStore';
import { getFaviconUrl } from '../../shared/utils/urlUtils';
import { cn } from '../../shared/utils/cn';

interface BundleItemProps {
  bundle: TabBundle;
  isExpanded: boolean;
  onToggle: () => void;
}

export function BundleItem({ bundle, isExpanded, onToggle }: BundleItemProps) {
  const { restoreBundle, deleteBundle, openTab } = useTabBundleStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRestore = (e: React.MouseEvent) => {
    e.stopPropagation();
    restoreBundle(bundle.id);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirm(true);
  };

  const handleConfirmDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    await deleteBundle(bundle.id);
    setIsDeleting(false);
    setShowConfirm(false);
  };

  const handleCancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirm(false);
  };

  const handleOpenTab = (tabId: string) => {
    openTab(tabId);
  };

  return (
    <div className="border-b border-border last:border-b-0">
      {/* Bundle Header */}
      <div
        onClick={onToggle}
        className={cn(
          'flex items-center gap-2 px-3 py-2.5',
          'hover:bg-accent cursor-pointer transition-colors'
        )}
      >
        {/* Expand/Collapse Icon */}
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
          className={cn(
            'flex-shrink-0 transition-transform duration-150',
            isExpanded && 'rotate-90'
          )}
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>

        {/* Folder Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="flex-shrink-0 text-primary"
        >
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>

        {/* Bundle Name & Count */}
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-foreground truncate block">
            {bundle.name}
          </span>
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {bundle.tabCount} {bundle.tabCount === 1 ? 'tab' : 'tabs'}
        </span>

        {/* Action Buttons */}
        {!showConfirm ? (
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Restore Button */}
            <button
              onClick={handleRestore}
              className={cn(
                'p-1.5 rounded hover:bg-muted transition-colors',
                'text-muted-foreground hover:text-foreground'
              )}
              title="Open all tabs in new window"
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
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" x2="21" y1="14" y2="3" />
              </svg>
            </button>

            {/* Delete Button */}
            <button
              onClick={handleDeleteClick}
              className={cn(
                'p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors',
                'text-muted-foreground hover:text-red-600'
              )}
              title="Delete session"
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
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            >
              {isDeleting ? '...' : 'Delete'}
            </button>
            <button
              onClick={handleCancelDelete}
              className="px-2 py-1 text-xs bg-muted text-foreground rounded hover:bg-muted/80"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Expanded Tab List */}
      {isExpanded && (
        <div className="pl-8 pr-3 pb-2 bg-muted/30">
          {bundle.tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => handleOpenTab(tab.id)}
              className={cn(
                'flex items-center gap-2 py-1.5 px-2 rounded',
                'hover:bg-accent cursor-pointer transition-colors'
              )}
            >
              <img
                src={getFaviconUrl(tab.url)}
                alt=""
                width={14}
                height={14}
                className="flex-shrink-0 rounded"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getFaviconUrl('example.com');
                }}
              />
              <span className="text-xs text-foreground truncate flex-1">{tab.title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
