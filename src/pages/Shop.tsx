import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BookCard from "@/components/landing/BookCard";
import { useBooks } from "@/hooks/useBooks";
import { useCart } from "@/hooks/useCart";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Book } from "@/lib/supabase";
import book1 from "@/assets/book-1.jpg";
import book2 from "@/assets/book-2.jpg";
import book3 from "@/assets/book-3.jpg";

const ShopPage = () => {
  const { data: books, isLoading, error } = useBooks();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Fallback books for display (with local images)
  const fallbackBooks = [
    { id: 1, image: book1, title: "The Winning Mindset", author: "A. Rahman", price: 450 },
    { id: 2, image: book2, title: "Stories of Bengal", author: "S. Ahmed", price: 380 },
    { id: 3, image: book3, title: "Learn Faster, Grow Smarter", author: "N. Karim", price: 520 },
  ];

  // Use database books if available, otherwise use fallback
  const displayBooks = books?.length ? 
    books.map((book, index) => ({
      id: book.id,
      image: (book as Book).image_url || fallbackBooks[index % fallbackBooks.length]?.image || book1,
      title: book.title,
      author: book.author,
      price: book.price,
      discount_percentage: (book as Book).discount_percentage,
      facebook_post_url: (book as Book).facebook_post_url,
      category: (book as Book).category || "General",
    })) :
    fallbackBooks.map(book => ({ ...book, category: "General" }));

  // Filter books based on search query and category
  const filteredBooks = useMemo(() => {
    let filtered = displayBooks;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(book => 
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
      );
    }
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(book => book.category === selectedCategory);
    }
    
    return filtered;
  }, [displayBooks, searchQuery, selectedCategory]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(displayBooks.map(book => book.category))];
    return ["all", ...cats];
  }, [displayBooks]);

  const handleAddToCart = (book: any) => {
    addItem({ 
      id: book.id, 
      title: book.title, 
      price: book.price, 
      image: book.image 
    });
  };

  const handleBuyNow = (book: any) => {
    addItem({ 
      id: book.id, 
      title: book.title, 
      price: book.price, 
      image: book.image 
    });
    // Navigate to checkout using React Router
    navigate("/checkout");
  };

  return (
    <>
      <Header onRequestBook={() => navigate("/#request")} />
      <main className="container mx-auto px-4 py-10">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Shop All Books</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our collection of carefully curated books. From self-help to fiction, 
            we have something for every reader.
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search books by title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
          
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="capitalize"
              >
                {category === "all" ? "All Categories" : category}
              </Button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} found
            {searchQuery && ` for "${searchQuery}"`}
            {selectedCategory !== "all" && ` in ${selectedCategory}`}
          </p>
        </div>

        {/* Books Grid */}
        {isLoading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading books...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-500 mb-4">Error loading books</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-4">No books found matching your criteria.</p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                image={book.image}
                title={book.title}
                author={book.author}
                price={`৳ ${book.price}`}
                originalPrice={typeof book.discount_percentage === 'number' && book.discount_percentage > 0 ? 
                  `৳ ${Math.round((book.price as number) / (1 - (book.discount_percentage as number) / 100))}` : 
                  undefined}
                discountLabel={typeof book.discount_percentage === 'number' && book.discount_percentage > 0 ? 
                  `${book.discount_percentage}% OFF` : 
                  undefined}
                onBuy={() => handleBuyNow(book)}
                onAddToCart={() => handleAddToCart(book)}
                facebookPostUrl={book.facebook_post_url}
              />
            ))}
          </div>
        )}

        {/* Empty State for No Books */}
        {!isLoading && !error && filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold mb-2">No Books Found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search terms or category filter.
            </p>
            <Button onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}>
              View All Books
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default ShopPage;
