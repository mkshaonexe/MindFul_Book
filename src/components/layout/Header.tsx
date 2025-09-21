import { Button } from "@/components/ui/button";
import { Search, ShoppingCart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBooks } from "@/hooks/useBooks";
import type { Book } from "@/lib/supabase";
import { useCart } from "@/hooks/useCart";

interface HeaderProps {
  onRequestBook: () => void;
}

const Header = ({ onRequestBook }: HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const { data: books } = useBooks();
  const { totalQuantity } = useCart();

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [] as Book[];
    return (books || [])
      .filter((b) =>
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [books, searchQuery]);

  // Always apply dark theme
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
  }, []);

  const goToSuggestion = (b: Book) => {
    navigate(`/allbooks?query=${encodeURIComponent(b.title)}`);
  };

  return (
    <header className="sticky top-0 z-50 glass-nav border-b">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <a href="/" aria-label="Homepage" className="font-semibold tracking-tight text-base md:text-lg">Mindful book</a>
        {!showSearch && (
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="/shop" className="story-link">Shop</a>
            <a href="/faq" className="story-link">FAQ</a>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {/* Wrapper is relative; input container can stay overflow-hidden while dropdown is a sibling */}
          <div className="relative">
            <div className={`flex items-center overflow-hidden transition-all duration-300 ${showSearch ? 'w-40 sm:w-56' : 'w-0'} bg-white/70 dark:bg-white/10 rounded-md border`}>
              <Input
                ref={searchRef}
                placeholder="Search by title or author"
                className="h-8 border-0 bg-transparent focus-visible:ring-0 text-sm"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setActiveIndex(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const q = searchQuery.trim();
                    if (suggestions.length > 0 && activeIndex >= 0 && activeIndex < suggestions.length) {
                      goToSuggestion(suggestions[activeIndex] as Book);
                      return;
                    }
                    if (q) navigate(`/allbooks?query=${encodeURIComponent(q)}`);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(i + 1, Math.max(0, suggestions.length - 1)));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Escape') {
                    setShowSearch(false);
                  }
                }}
                aria-label="Search books"
              />
            </div>
            {showSearch && searchQuery && (
              <div className="absolute left-0 right-0 mt-1 rounded-md border bg-popover text-popover-foreground shadow-md max-h-80 overflow-y-auto z-[60]">
                {suggestions.length === 0 ? (
                  <div className="text-sm text-muted-foreground px-3 py-2">No matches</div>
                ) : (
                  suggestions.map((b, idx) => {
                    const imageSrc = (b as Book).image_url || '/placeholder.svg';
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={b.id}
                        className={`w-full text-left flex items-center gap-3 p-2 ${isActive ? 'bg-accent/70' : 'hover:bg-accent/50'}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => goToSuggestion(b)}
                      >
                        <img src={imageSrc} alt={b.title} className="w-8 h-10 object-cover rounded border" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{b.title}</div>
                          <div className="text-xs text-muted-foreground truncate">{b.author}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 md:h-9 md:w-9"
            onClick={() => {
              const next = !showSearch;
              setShowSearch(next);
              requestAnimationFrame(() => {
                if (next && searchRef.current) searchRef.current.focus();
              });
            }}
          >
            <Search className="w-4 h-4" />
            <span className="sr-only">Search</span>
          </Button>

          
          {/* Request a book - visible when not searching */}
          {!showSearch && (
            <Button
              variant="hero"
              size="sm"
              className="hover-scale h-8 px-3 text-xs md:h-9 md:px-4 md:text-sm inline-flex"
              onClick={onRequestBook}
              aria-label="Request a book"
            >
              Request a book
            </Button>
          )}
          <button
            aria-label="Open cart"
            className="relative h-8 w-8 md:h-9 md:w-9 rounded-md border bg-white/70 dark:bg-white/10 hover:bg-accent/50"
            onClick={() => navigate("/cart")}
          >
            <ShoppingCart className="w-4 h-4 m-auto" />
            {totalQuantity > 0 && (
              <span className="absolute -top-1 -right-1 text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-white">
                {totalQuantity > 99 ? '99+' : totalQuantity}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
