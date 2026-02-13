import { useState, useEffect, useRef } from 'react';
import { useTabBundleStore } from '../../store/tabBundleStore';
import { cn } from '../../shared/utils/cn';

export function SaveTabsButton() {
  const { isSaving, createBundle } = useTabBundleStore();
  const [customName, setCustomName] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success'>('idle');
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleNameInput = () => {
    setShowInput(!showInput);
    if (!showInput) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleNameInput();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!isSaving && saveState === 'idle') {
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isSaving, saveState, showInput]);

  useEffect(() => {
    if (showInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showInput]);

  const handleSave = async () => {
    setSaveState('saving');
    const options = customName.trim() ? { customName: customName.trim() } : undefined;
    const bundle = await createBundle(options);
    if (bundle) {
      setCustomName('');
      setShowInput(false);
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 1500);
    } else {
      setSaveState('idle');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setShowInput(false);
      setCustomName('');
    }
  };

  const isMac = navigator.platform.includes('Mac');

  return (
    <div className="px-5 pt-4 pb-2">
      <div className="bg-card/80 backdrop-blur-sm rounded-2xl shadow-soft border border-black/[0.04] p-4">
        {/* Name input */}
        <div
          className={cn(
            'overflow-hidden transition-all duration-200',
            showInput ? 'max-h-12 opacity-100 mb-3' : 'max-h-0 opacity-0'
          )}
        >
          <input
            ref={inputRef}
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Session name..."
            className={cn(
              'w-full px-3.5 py-2.5 text-xs rounded-xl',
              'bg-background/60 border border-border/50',
              'focus:outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/10',
              'placeholder:text-muted-foreground/40',
              'transition-all'
            )}
          />
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={isSaving || saveState === 'success'}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-3 rounded-full text-xs font-medium',
            'transition-all duration-200',
            saveState === 'success'
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
              : 'bg-gradient-to-r from-primary to-blue-600 text-white shadow-soft hover:shadow-soft-lg active:scale-[0.98]'
          )}
        >
          {saveState === 'saving' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Saving...
            </>
          ) : saveState === 'success' ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Saved!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              Save Session
            </>
          )}
        </button>

        {/* Hints */}
        <div className="flex items-center justify-between mt-3 px-0.5">
          <button
            onClick={toggleNameInput}
            className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            {showInput ? 'Hide' : 'Add name'}
            <span className="px-1.5 py-0.5 bg-muted/50 rounded text-[9px]">
              {isMac ? '⇧⌘S' : '^⇧S'}
            </span>
          </button>
          <span className="px-1.5 py-0.5 bg-muted/50 rounded text-[9px] text-muted-foreground/60">
            {isMac ? '⌘S' : '^S'}
          </span>
        </div>
      </div>
    </div>
  );
}
