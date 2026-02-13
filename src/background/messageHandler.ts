import type {
  MessageRequest,
  MessageResponse,
  GetBookmarksByFolderRequest,
  SyncTriggerRequest,
  CreateTabBundleRequest,
  RestoreTabBundleRequest,
  DeleteTabBundleRequest,
  OpenBundleTabRequest,
} from '../shared/types/messages';
import type { AuthResponse } from '../shared/types/auth';
import type { SyncMessageResponse } from '../shared/types/sync';
import type { TabBundleResponse } from '../shared/types/messages';
import { bookmarkService } from './bookmarkService';
import { authService } from './authService';
import { syncService } from './syncService';
import { tabBundleService } from './tabBundleService';

export async function handleMessage(message: MessageRequest): Promise<MessageResponse> {
  try {
    switch (message.type) {
      // Bookmark messages
      case 'GET_ALL_BOOKMARKS':
        return {
          type: 'BOOKMARKS_RESPONSE',
          data: await bookmarkService.getAllBookmarks(),
        };

      case 'GET_FOLDERS':
        return {
          type: 'FOLDERS_RESPONSE',
          data: await bookmarkService.getFolders(),
        };

      case 'GET_BOOKMARKS_BY_FOLDER':
        return {
          type: 'BOOKMARKS_RESPONSE',
          data: await bookmarkService.getBookmarksByFolder(
            (message as GetBookmarksByFolderRequest).folderId
          ),
        };

      // Auth messages
      case 'AUTH_LOGIN':
        return await handleAuthLogin();

      case 'AUTH_LOGOUT':
        return await handleAuthLogout();

      case 'AUTH_GET_STATE':
        return await handleAuthGetState();

      case 'AUTH_REFRESH':
        return await handleAuthRefresh();

      // Sync messages
      case 'SYNC_BOOKMARKS':
        return await handleSyncBookmarks(message as SyncTriggerRequest);

      case 'SYNC_GET_STATUS':
        return await handleSyncGetStatus();

      // Tab Bundle messages
      case 'GET_TAB_BUNDLES':
        return await handleGetTabBundles();

      case 'CREATE_TAB_BUNDLE':
        return await handleCreateTabBundle(message as CreateTabBundleRequest);

      case 'RESTORE_TAB_BUNDLE':
        return await handleRestoreTabBundle(message as RestoreTabBundleRequest);

      case 'DELETE_TAB_BUNDLE':
        return await handleDeleteTabBundle(message as DeleteTabBundleRequest);

      case 'OPEN_BUNDLE_TAB':
        return await handleOpenBundleTab(message as OpenBundleTabRequest);

      default:
        return {
          type: 'ERROR',
          error: `Unknown message type: ${(message as { type: string }).type}`,
        };
    }
  } catch (error) {
    return {
      type: 'ERROR',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function handleAuthLogin(): Promise<AuthResponse> {
  try {
    const authState = await authService.signIn();

    // Auto-sync bookmarks after login (fire-and-forget)
    syncService.initialSync().catch((err) =>
      console.error('Auto-sync after login failed:', err)
    );

    return {
      type: 'AUTH_LOGIN_RESPONSE',
      success: true,
      data: authState,
    };
  } catch (error) {
    return {
      type: 'AUTH_ERROR',
      error: error instanceof Error ? error.message : 'Login failed',
    };
  }
}

async function handleAuthLogout(): Promise<AuthResponse> {
  try {
    await authService.signOut();
    return {
      type: 'AUTH_LOGOUT_RESPONSE',
      success: true,
    };
  } catch (error) {
    return {
      type: 'AUTH_ERROR',
      error: error instanceof Error ? error.message : 'Logout failed',
    };
  }
}

async function handleAuthGetState(): Promise<AuthResponse> {
  try {
    const authState = await authService.getAuthState();
    return {
      type: 'AUTH_STATE_RESPONSE',
      data: authState,
    };
  } catch (error) {
    return {
      type: 'AUTH_ERROR',
      error: error instanceof Error ? error.message : 'Failed to get auth state',
    };
  }
}

async function handleAuthRefresh(): Promise<AuthResponse> {
  try {
    const authState = await authService.refreshAuth();
    return {
      type: 'AUTH_LOGIN_RESPONSE',
      success: true,
      data: authState,
    };
  } catch (error) {
    return {
      type: 'AUTH_ERROR',
      error: error instanceof Error ? error.message : 'Token refresh failed',
    };
  }
}

async function handleSyncBookmarks(message: SyncTriggerRequest): Promise<SyncMessageResponse> {
  try {
    const syncResponse = await syncService.syncBookmarks(message.mode);
    return {
      type: 'SYNC_SUCCESS',
      data: syncResponse,
    };
  } catch (error) {
    return {
      type: 'SYNC_ERROR',
      error: error instanceof Error ? error.message : 'Sync failed',
    };
  }
}

async function handleSyncGetStatus(): Promise<SyncMessageResponse> {
  try {
    const syncState = await syncService.getSyncStatus();
    return {
      type: 'SYNC_STATUS',
      data: syncState,
    };
  } catch (error) {
    return {
      type: 'SYNC_ERROR',
      error: error instanceof Error ? error.message : 'Failed to get sync status',
    };
  }
}

// Tab Bundle Handlers
async function handleGetTabBundles(): Promise<TabBundleResponse> {
  const bundles = await tabBundleService.getBundles();
  return {
    type: 'TAB_BUNDLES_RESPONSE',
    data: bundles,
  };
}

async function handleCreateTabBundle(
  message: CreateTabBundleRequest
): Promise<TabBundleResponse> {
  const bundle = await tabBundleService.createBundle(message.options);
  return {
    type: 'TAB_BUNDLE_CREATED',
    data: bundle,
  };
}

async function handleRestoreTabBundle(
  message: RestoreTabBundleRequest
): Promise<TabBundleResponse> {
  await tabBundleService.restoreBundle(message.bundleId);
  return {
    type: 'TAB_BUNDLE_SUCCESS',
  };
}

async function handleDeleteTabBundle(
  message: DeleteTabBundleRequest
): Promise<TabBundleResponse> {
  await tabBundleService.deleteBundle(message.bundleId);
  return {
    type: 'TAB_BUNDLE_SUCCESS',
  };
}

async function handleOpenBundleTab(
  message: OpenBundleTabRequest
): Promise<TabBundleResponse> {
  await tabBundleService.openTab(message.tabId);
  return {
    type: 'TAB_BUNDLE_SUCCESS',
  };
}
