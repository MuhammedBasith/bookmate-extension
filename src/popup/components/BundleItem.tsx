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
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRestoring(true);
    await restoreBundle(bundle.id);
    setTimeout(() => setIsRestoring(false), 500);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirm(true);
  };

  const handleConfirmDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    await deleteBundle(bundle.id);
  };

  const handleCancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirm(false);
  };

  const formatRelativeTime = (timestamp: number): string => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-card/80 backdrop-blur-sm rounded-2xl shadow-soft border border-black/[0.04]">
      <div onClick={onToggle} className="flex items-center gap-3 p-3.5 cursor-pointer">
        {/* Icon */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center flex-shrink-0">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M3 9h18" />
            <path d="M9 21V9" />
          </svg>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-foreground truncate leading-tight">{bundle.name}</p>
          <p className="text-[11px] text-muted-foreground/60 mt-0.5">
            {bundle.tabCount} tabs · {formatRelativeTime(bundle.dateCreated)}
          </p>
        </div>

        {/* Actions */}
        {!showConfirm ? (
          <div className="flex items-center gap-1">
            <button
              onClick={handleRestore}
              disabled={isRestoring}
              className="p-2 rounded-lg text-primary bg-primary/8 hover:bg-primary/12 transition-colors disabled:opacity-50"
              title="Open all"
            >
              {isRestoring ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="14" height="14" x="8" y="8" rx="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              )}
            </button>
            <button
              onClick={handleDeleteClick}
              className="p-2 rounded-lg text-muted-foreground/50 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="Delete"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="px-2.5 py-1.5 text-[10px] font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              {isDeleting ? '...' : 'Delete'}
            </button>
            <button
              onClick={handleCancelDelete}
              className="px-2.5 py-1.5 text-[10px] font-medium rounded-lg text-muted-foreground bg-muted/60 hover:bg-muted transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Expanded tabs */}
      {isExpanded && (
        <div className="px-3.5 pb-3.5">
          <div className="bg-background/50 rounded-xl overflow-hidden border border-black/[0.02]">
            {bundle.tabs.map((tab, i) => (
              <div
                key={tab.id}
                onClick={() => openTab(tab.id)}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2.5 cursor-pointer',
                  'hover:bg-muted/30 transition-colors',
                  i !== bundle.tabs.length - 1 && 'border-b border-border/20'
                )}
              >
                <img
                  src={getFaviconUrl(tab.url)}
                  alt=""
                  width={14}
                  height={14}
                  className="rounded-sm opacity-60"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getFaviconUrl('example.com');
                  }}
                />
                <span className="text-[11px] text-foreground/60 truncate flex-1">
                  {tab.title}
                </span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/25 flex-shrink-0">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" x2="21" y1="14" y2="3" />
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
