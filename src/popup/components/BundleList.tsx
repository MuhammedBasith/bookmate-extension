import { useTabBundleStore } from '../../store/tabBundleStore';
import { BundleItem } from './BundleItem';

export function BundleList() {
  const { bundles, isLoading, error, expandedBundleId, setExpandedBundle, clearError } =
    useTabBundleStore();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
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
            className="animate-spin"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <span className="text-sm">Loading sessions...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-sm text-red-500 mb-2">{error}</p>
          <button
            onClick={clearError}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  if (bundles.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-muted-foreground/50 mb-3"
        >
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          <line x1="12" x2="12" y1="11" y2="17" />
          <line x1="9" x2="15" y1="14" y2="14" />
        </svg>
        <p className="text-sm text-muted-foreground mb-1">No saved sessions</p>
        <p className="text-xs text-muted-foreground/70">
          Click "Save All Tabs" to save your current tabs
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-3 py-2 sticky top-0 bg-background border-b border-border">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Saved Sessions
        </h3>
      </div>
      <div>
        {bundles.map((bundle) => (
          <BundleItem
            key={bundle.id}
            bundle={bundle}
            isExpanded={expandedBundleId === bundle.id}
            onToggle={() => setExpandedBundle(bundle.id)}
          />
        ))}
      </div>
    </div>
  );
}
