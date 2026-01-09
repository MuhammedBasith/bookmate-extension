import type { FlattenedBookmark, BookmarkFolder } from '../types/bookmark';

/**
 * Flatten Chrome's bookmark tree into a flat array of bookmarks
 */
export function flattenBookmarkTree(
  nodes: chrome.bookmarks.BookmarkTreeNode[],
  parentPath: string = '',
  parentId: string = '',
  ancestorIds: string[] = []
): FlattenedBookmark[] {
  const bookmarks: FlattenedBookmark[] = [];

  for (const node of nodes) {
    const currentPath = parentPath ? `${parentPath} > ${node.title}` : node.title;
    const currentAncestors = parentId ? [...ancestorIds, parentId] : ancestorIds;

    // If it has a URL, it's a bookmark (not a folder)
    if (node.url) {
      bookmarks.push({
        id: node.id,
        title: node.title || extractTitleFromUrl(node.url),
        url: node.url,
        folderId: parentId,
        folderPath: parentPath || 'Bookmarks',
        ancestorIds: currentAncestors,
        dateAdded: node.dateAdded || Date.now(),
      });
    }

    // Recursively process children
    if (node.children) {
      bookmarks.push(
        ...flattenBookmarkTree(node.children, currentPath, node.id, currentAncestors)
      );
    }
  }

  return bookmarks;
}

/**
 * Extract folder structure from bookmark tree
 */
export function extractFolders(
  nodes: chrome.bookmarks.BookmarkTreeNode[],
  parentPath: string = '',
  depth: number = 0
): BookmarkFolder[] {
  const folders: BookmarkFolder[] = [];

  for (const node of nodes) {
    // Folders don't have URLs
    if (!node.url && node.children) {
      const currentPath = parentPath ? `${parentPath} > ${node.title}` : node.title;
      const bookmarkCount = countBookmarksInFolder(node);

      // Skip the root node (id: "0") but process its children
      if (node.id !== '0') {
        folders.push({
          id: node.id,
          title: node.title || 'Untitled Folder',
          parentId: node.parentId || null,
          path: currentPath,
          depth,
          bookmarkCount,
        });
      }

      // Recursively process children
      folders.push(
        ...extractFolders(node.children, node.id === '0' ? '' : currentPath, node.id === '0' ? 0 : depth + 1)
      );
    }
  }

  return folders;
}

/**
 * Count bookmarks in a folder (including nested folders)
 */
function countBookmarksInFolder(node: chrome.bookmarks.BookmarkTreeNode): number {
  let count = 0;

  if (node.children) {
    for (const child of node.children) {
      if (child.url) {
        count++;
      } else if (child.children) {
        count += countBookmarksInFolder(child);
      }
    }
  }

  return count;
}

/**
 * Extract a title from URL if bookmark has no title
 */
function extractTitleFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
}
