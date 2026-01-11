# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BookMate is a Chrome extension (Manifest V3) for bookmark search with fuzzy matching. It uses React for the popup UI and a service worker for background operations.

## Commands

```bash
npm run build      # TypeScript check + Vite build → outputs to dist/
npm run dev        # Vite dev server (limited use for extension dev)
npm run lint       # ESLint for src/
npm run typecheck  # TypeScript without emit
```

After building, load the `dist/` folder as an unpacked extension in Chrome at `chrome://extensions/`.

## Architecture

### Entry Points

- **Popup**: [src/popup/main.tsx](src/popup/main.tsx) → React app rendered in extension popup
- **Background**: [src/background/index.ts](src/background/index.ts) → Service worker handling Chrome APIs

### Communication Pattern

Popup ↔ Background uses Chrome message passing:
1. Popup sends typed messages via `chrome.runtime.sendMessage()`
2. Background handles in [messageHandler.ts](src/background/messageHandler.ts) and routes to services
3. Message types defined in [src/shared/types/messages.ts](src/shared/types/messages.ts)

### State Management

- **Zustand stores** in `src/store/`: `useBookmarkStore` for bookmarks/search, `useAuthStore` for auth state
- **React Query** available but not heavily used yet

### Search

Fuzzy search via Fuse.js in [searchService.ts](src/shared/services/searchService.ts). Builds index from bookmarks, searches on title/URL/folder path.

### Backend Integration

- API URL set via `VITE_API_URL` env var (baked at build time)
- Endpoints defined in [src/shared/constants/api.ts](src/shared/constants/api.ts)
- Google OAuth via `chrome.identity` API

## Path Aliases

```
@/         → src/
@shared/   → src/shared/
@popup/    → src/popup/
@background/ → src/background/
@store/    → src/store/
```

## Key Files

- [src/manifest.json](src/manifest.json) - Extension manifest (permissions, service worker config)
- [vite.config.ts](vite.config.ts) - Multi-entry build (popup HTML + background JS), copies manifest/icons to dist
- [src/background/bookmarkService.ts](src/background/bookmarkService.ts) - Chrome bookmarks API wrapper with caching
- [src/popup/hooks/useBookmarks.ts](src/popup/hooks/useBookmarks.ts) - Hook that fetches bookmarks and builds search index
