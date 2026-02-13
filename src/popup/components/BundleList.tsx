import { useTabBundleStore } from '../../store/tabBundleStore';
import { BundleItem } from './BundleItem';

export function BundleList() {
  const { bundles, isLoading, error, expandedBundleId, setExpandedBundle, clearError } =
    useTabBundleStore();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-muted-foreground/60">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <span className="text-xs">Loading sessions...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center px-5">
        <div className="bg-card/80 backdrop-blur-sm rounded-2xl shadow-soft border border-black/[0.04] p-5 text-center max-w-[240px]">
          <p className="text-xs font-medium text-foreground mb-1">Something went wrong</p>
          <p className="text-[10px] text-muted-foreground/60 mb-3">{error}</p>
          <button
            onClick={clearError}
            className="px-4 py-1.5 text-[10px] font-medium rounded-lg bg-muted/60 text-foreground hover:bg-muted transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (bundles.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-5">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
          </div>
          <p className="text-[13px] font-medium text-foreground mb-1">No saved sessions</p>
          <p className="text-[11px] text-muted-foreground/60 max-w-[180px] mx-auto">
            Save your open tabs to restore them anytime
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 pb-2.5">
        <p className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">
          Saved Sessions
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5">
        <div className="space-y-2.5">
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
    </div>
  );
}
