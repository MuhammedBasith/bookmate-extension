import { useBookmarks } from './hooks/useBookmarks';
import { SearchBar, FolderFilter, BookmarkList, Footer } from './components';
import './styles/index.css';

export function App() {
  // Initialize bookmark fetching
  useBookmarks();

  return (
    <div className="w-[400px] h-[600px] bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="p-4 border-b border-border">
        <h1 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-primary"
          >
            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
          </svg>
          BookmarkBrain
        </h1>
        <SearchBar />
      </header>

      {/* Folder Filter */}
      <FolderFilter />

      {/* Bookmark List */}
      <BookmarkList />

      {/* Footer */}
      <Footer />
    </div>
  );
}
