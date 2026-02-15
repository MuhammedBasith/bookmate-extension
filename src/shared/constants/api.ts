// Backend API URL
// This is read from VITE_API_URL environment variable at build time
// Set it in your .env file before building:
//   VITE_API_URL=http://localhost:3000 (development)
//   VITE_API_URL=https://your-api.com (production)
//
// The value is baked into the extension at build time.
// To change it, update .env and rebuild the extension.
export const API_URL: string =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:3000';

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH_GOOGLE: '/auth/google',
  AUTH_ME: '/auth/me',
  AUTH_LOGOUT: '/auth/logout',

  // Bookmarks
  BOOKMARKS: '/bookmarks',
  BOOKMARKS_SYNC: '/bookmarks/sync',
  BOOKMARKS_SEARCH: '/bookmarks/search',
  BOOKMARKS_CRAWL: '/bookmarks/crawl',
  BOOKMARKS_CRAWL_STATUS: '/bookmarks/crawl/status',
  BOOKMARKS_CRAWL_RE_EMBED: '/bookmarks/crawl/re-embed',

  // Folders
  FOLDERS: '/folders',

  // Health
  HEALTH: '/health',
} as const;
