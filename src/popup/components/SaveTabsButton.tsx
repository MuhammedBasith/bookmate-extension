import { useState } from 'react';
import { useTabBundleStore } from '../../store/tabBundleStore';
import { cn } from '../../shared/utils/cn';

export function SaveTabsButton() {
  const { isSaving, createBundle } = useTabBundleStore();
  const [customName, setCustomName] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleSave = async () => {
    const options = customName.trim() ? { customName: customName.trim() } : undefined;
    const bundle = await createBundle(options);
    if (bundle) {
      setCustomName('');
      setShowInput(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setShowInput(false);
      setCustomName('');
    }
  };

  return (
    <div className="p-3 border-b border-border">
      <div className="flex items-center gap-2">
        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-3 py-2',
            'bg-primary text-primary-foreground rounded-md',
            'hover:bg-primary/90 transition-colors',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'text-sm font-medium'
          )}
        >
          {isSaving ? (
            <>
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
              Saving...
            </>
          ) : (
            <>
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
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              Save All Tabs
            </>
          )}
        </button>

        {/* Toggle custom name input */}
        <button
          onClick={() => setShowInput(!showInput)}
          className={cn(
            'p-2 rounded-md border border-border',
            'hover:bg-muted transition-colors',
            showInput && 'bg-muted'
          )}
          title="Add custom name"
        >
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
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
      </div>

      {/* Custom name input */}
      {showInput && (
        <div className="mt-2">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Session name (optional)"
            className={cn(
              'w-full px-3 py-2 text-sm rounded-md',
              'bg-background border border-border',
              'focus:outline-none focus:ring-2 focus:ring-primary/20',
              'placeholder:text-muted-foreground'
            )}
            autoFocus
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Press Enter to save, Escape to cancel
          </p>
        </div>
      )}
    </div>
  );
}
