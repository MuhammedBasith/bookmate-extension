import { useEffect } from 'react';
import { useTabBundleStore } from '../../store/tabBundleStore';
import { SaveTabsButton } from './SaveTabsButton';
import { BundleList } from './BundleList';

export function TabBundler() {
  const { fetchBundles } = useTabBundleStore();

  // Fetch bundles on mount
  useEffect(() => {
    fetchBundles();
  }, [fetchBundles]);

  return (
    <div className="flex flex-col h-full">
      <SaveTabsButton />
      <BundleList />
    </div>
  );
}
