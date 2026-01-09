# BookmarkBrain

A modern Chrome extension for searching and managing your bookmarks with fuzzy search capabilities.

## Features

- **View all bookmarks** - See all your bookmarks in a clean, organized interface
- **Fuzzy search** - Find bookmarks even with typos (e.g., "Gthub" finds "GitHub")
- **Folder filtering** - Filter bookmarks by folder
- **Dark mode** - Automatically matches your system preference
- **Keyboard shortcut** - Open with `Cmd+Shift+B` (Mac) or `Ctrl+Shift+B` (Windows)

## Installation

### Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the extension:**
   ```bash
   npm run build
   ```

3. **Load in Chrome:**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. **Test the extension:**
   - Click the BookmarkBrain icon in your toolbar
   - Or use `Cmd+Shift+B` / `Ctrl+Shift+B`

### Development

For development with hot reload:
```bash
npm run dev
```

Note: For Chrome extensions, you'll need to rebuild (`npm run build`) and reload the extension in Chrome to see changes.

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Fuse.js** - Fuzzy search
- **@tanstack/react-virtual** - Virtual scrolling for performance

## Project Structure

```
bookmark-brain/
├── src/
│   ├── background/      # Service worker (Chrome extension background script)
│   ├── popup/           # React popup UI
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   └── styles/      # CSS styles
│   ├── shared/          # Shared code between popup and background
│   │   ├── types/       # TypeScript types
│   │   ├── utils/       # Utility functions
│   │   └── services/    # Services (search, messaging)
│   ├── store/           # Zustand state management
│   └── manifest.json    # Chrome extension manifest
├── public/
│   └── icons/           # Extension icons
└── dist/                # Built extension (load this in Chrome)
```

## Future Enhancements

- Backend integration for semantic search
- LLM-powered bookmark summaries
- Vector store for intelligent search
- Bookmark content crawling

## License

MIT
