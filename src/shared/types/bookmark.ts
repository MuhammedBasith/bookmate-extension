/**
 * Flattened bookmark representation for search and display
 */
export interface FlattenedBookmark {
  id: string;
  title: string;
  url: string;
  folderId: string;
  folderPath: string;
  ancestorIds: string[];
  dateAdded: number;
}

/**
 * Folder representation for the folder tree
 */
export interface BookmarkFolder {
  id: string;
  title: string;
  parentId: string | null;
  path: string;
  depth: number;
  bookmarkCount: number;
}
