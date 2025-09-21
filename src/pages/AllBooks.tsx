import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BookCard from "@/components/landing/BookCard";
import { useBooks } from "@/hooks/useBooks";
import { useCart } from "@/hooks/useCart";
import { Book } from "@/lib/supabase";
import book1 from "@/assets/book-1.jpg";
import book2 from "@/assets/book-2.jpg";
import book3 from "@/assets/book-3.jpg";

const AllBooks = () => {

  const { data: books, isLoading, error } = useBooks();
  const { addItem } = useCart();
  const location = useLocation();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const query = (params.get('query') || '').toLowerCase();

  const fallbackImages = [book1, book2, book3];

  const displayBooks = useMemo(() => {
    const list = (books && books.length > 0 ? books : []) as Book[];
    if (!query) return list;
    return list.filter((b) =>
      (b.title || '').toLowerCase().includes(query) ||
      (b.author || '').toLowerCase().includes(query)
    );
  }, [books, query]) as Book[];

  const handleBuyBook = (book: Book) => {
    // Add to cart and navigate to checkout instead of opening modal
    addItem({ 
      id: book.id, 
      title: book.title, 
      price: book.price, 
      image: (book.image_url as string) || book1
    });
    // Navigate to checkout page
    window.location.href = "/checkout";
  };

  return (
    <>
      <Header onRequestBook={() => setOpen(true)} />
      <main>
        <section className="container mx-auto px-4 py-10" aria-labelledby="all-books">
          <h1 id="all-books" className="text-3xl font-semibold mb-6">All Books</h1>
          {isLoading ? (
            <div>Loading books...</div>
          ) : error ? (
            <div className="text-red-500">Failed to load books</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {(displayBooks.length > 0 ? displayBooks : []).map((b, index) => (
                <BookCard
                  key={b.id}
                  image={(b.image_url as string) || fallbackImages[index % fallbackImages.length]}
                  title={b.title}
                  author={b.author}
                  price={`৳ ${b.price}`}
                  originalPrice={typeof b.discount_percentage === 'number' && b.discount_percentage > 0 ? `৳ ${Math.round((b.price as number) / (1 - (b.discount_percentage as number) / 100))}` : undefined}
                  discountLabel={typeof b.discount_percentage === 'number' && b.discount_percentage > 0 ? `${b.discount_percentage}% OFF` : undefined}
                  onBuy={() => handleBuyBook(b)}
                  facebookPostUrl={(b as any).facebook_post_url}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
};

export default AllBooks;


