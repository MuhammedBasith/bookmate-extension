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

/** Bookmark enriched with AI pipeline data (from semantic search API) */
export interface SemanticBookmark {
  id: string;
  chromeId: string;
  title: string;
  url: string;
  folderPath: string | null;
  dateAdded: string | null;
  crawlStatus: string;
  summary: string | null;
  similarity: number;
}

/** Pipeline processing status counts */
export interface PipelineStatus {
  total: number;
  pending: number;
  crawling: number;
  summarizing: number;
  embedding: number;
  completed: number;
  failed: number;
  skipped: number;
  isRunning: boolean;
}
