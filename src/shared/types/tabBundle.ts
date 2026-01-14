/**
 * Tab Bundle Types
 *
 * Tab bundles allow users to save all open tabs as a bookmark folder
 * and restore them later with one click.
 */

/**
 * Represents a tab bundle (session) stored as a bookmark folder
 */
export interface TabBundle {
  /** Chrome folder ID */
  id: string;
  /** Folder title (e.g., "Jan 14, 2026" or "Jan 14, 2026 - Work") */
  name: string;
  /** Unix timestamp when bundle was created */
  dateCreated: number;
  /** Bookmarks in the folder */
  tabs: TabBundleItem[];
  /** Number of tabs in the bundle */
  tabCount: number;
}

/**
 * Individual tab within a bundle
 */
export interface TabBundleItem {
  /** Chrome bookmark ID */
  id: string;
  /** Tab/bookmark title */
  title: string;
  /** Tab URL */
  url: string;
  /** Position in the bundle */
  index: number;
}

/**
 * Options for creating a bundle
 */
export interface CreateBundleOptions {
  /** Optional custom name suffix (e.g., "Work Research") */
  customName?: string;
}

/** Storage key for tracking the main sessions folder ID */
export const SESSIONS_FOLDER_KEY = 'bookmate_sessions_folder_id';

/** Name of the main sessions folder in Chrome bookmarks */
export const SESSIONS_FOLDER_NAME = 'BookMate Sessions';
