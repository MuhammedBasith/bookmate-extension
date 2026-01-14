import { create } from 'zustand';
import type { TabBundle, CreateBundleOptions } from '../shared/types/tabBundle';
import type {
  TabBundlesResponse,
  TabBundleCreatedResponse,
  TabBundleResponse,
} from '../shared/types/messages';

interface TabBundleStore {
  // State
  bundles: TabBundle[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  expandedBundleId: string | null;

  // Actions
  fetchBundles: () => Promise<void>;
  createBundle: (options?: CreateBundleOptions) => Promise<TabBundle | null>;
  restoreBundle: (bundleId: string) => Promise<void>;
  deleteBundle: (bundleId: string) => Promise<void>;
  openTab: (tabId: string) => Promise<void>;
  setExpandedBundle: (bundleId: string | null) => void;
  clearError: () => void;
}

/**
 * Send message to background service worker
 */
async function sendMessage<T extends TabBundleResponse>(
  message: Record<string, unknown>
): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: T) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

export const useTabBundleStore = create<TabBundleStore>((set, get) => ({
  // Initial state
  bundles: [],
  isLoading: false,
  isSaving: false,
  error: null,
  expandedBundleId: null,

  // Fetch all bundles
  fetchBundles: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await sendMessage<TabBundlesResponse>({
        type: 'GET_TAB_BUNDLES',
      });

      if (response.type === 'TAB_BUNDLES_RESPONSE') {
        set({ bundles: response.data, isLoading: false });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load sessions',
        isLoading: false,
      });
    }
  },

  // Create a new bundle
  createBundle: async (options) => {
    set({ isSaving: true, error: null });
    try {
      const response = await sendMessage<TabBundleCreatedResponse>({
        type: 'CREATE_TAB_BUNDLE',
        options,
      });

      if (response.type === 'TAB_BUNDLE_CREATED') {
        // Refresh bundles list
        await get().fetchBundles();
        set({ isSaving: false });
        return response.data;
      }

      set({ isSaving: false });
      return null;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to save tabs',
        isSaving: false,
      });
      return null;
    }
  },

  // Restore a bundle (open all tabs in new window)
  restoreBundle: async (bundleId) => {
    try {
      await sendMessage({ type: 'RESTORE_TAB_BUNDLE', bundleId });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to restore session',
      });
    }
  },

  // Delete a bundle
  deleteBundle: async (bundleId) => {
    try {
      await sendMessage({ type: 'DELETE_TAB_BUNDLE', bundleId });
      // Refresh bundles list
      await get().fetchBundles();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete session',
      });
    }
  },

  // Open a single tab from a bundle
  openTab: async (tabId) => {
    try {
      await sendMessage({ type: 'OPEN_BUNDLE_TAB', tabId });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to open tab',
      });
    }
  },

  // Toggle expanded bundle
  setExpandedBundle: (bundleId) => {
    const current = get().expandedBundleId;
    set({ expandedBundleId: current === bundleId ? null : bundleId });
  },

  // Clear error
  clearError: () => set({ error: null }),
}));
