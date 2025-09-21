import Header from "@/components/layout/Header";
import Hero from "@/components/landing/Hero";
import BookRequestDialog from "@/components/landing/BookRequestDialog";
import BookCard from "@/components/landing/BookCard";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/layout/Footer";
import book1 from "@/assets/book-1.jpg";
import book2 from "@/assets/book-2.jpg";
import book3 from "@/assets/book-3.jpg";
import { useState } from "react";
import { useCart } from "@/hooks/useCart";
import { useBooks } from "@/hooks/useBooks";
import { Book } from "@/lib/supabase";

const Index = () => {
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const { data: books, isLoading: booksLoading, error: booksError } = useBooks();
  const { addItem } = useCart();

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
    })) :
    fallbackBooks;

  const handleBuyBook = (b: any) => {
    // Add to cart and navigate to checkout instead of opening modal
    addItem({ 
      id: b.id, 
      title: b.title, 
      price: b.price, 
      image: b.image 
    });
    // Navigate to checkout page
    window.location.href = "/checkout";
  };

  const handleAddToCart = (b: any) => {
    addItem({ id: b.id, title: b.title, price: b.price, image: b.image });
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "Do I need to create an account?", "acceptedAnswer": { "@type": "Answer", "text": "No. You can buy without logging in. Optionally connect Google later to view your order history." } },
      { "@type": "Question", "name": "Which payments are supported?", "acceptedAnswer": { "@type": "Answer", "text": "bKash for Bangladesh. More methods coming soon." } },
      { "@type": "Question", "name": "How fast is delivery?", "acceptedAnswer": { "@type": "Answer", "text": "1–3 business days in major cities; 3–5 days nationwide." } }
    ]
  };

  return (
    <>
      <Header onRequestBook={() => setRequestDialogOpen(true)} />
      <Hero onBuyNow={() => {}} />

      <main>
        <section className="container mx-auto px-4 py-10" aria-labelledby="top-books">
          <h2 id="top-books" className="text-2xl font-semibold mb-6">Top picks</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {booksLoading ? (
              <div className="col-span-full text-center">Loading books...</div>
            ) : booksError ? (
              <div className="col-span-full text-center text-red-500">Error loading books</div>
            ) : (
              displayBooks.map((b) => (
                <BookCard 
                  key={b.id} 
                  image={b.image} 
                  title={b.title} 
                  author={b.author} 
                  price={`৳ ${b.price}`} 
                  originalPrice={typeof b.discount_percentage === 'number' && b.discount_percentage > 0 ? `৳ ${Math.round((b.price as number) / (1 - (b.discount_percentage as number) / 100))}` : undefined}
                  discountLabel={typeof b.discount_percentage === 'number' && b.discount_percentage > 0 ? `${b.discount_percentage}% OFF` : undefined}
                  onBuy={() => handleBuyBook(b)} 
                  onAddToCart={() => handleAddToCart(b)}
                  facebookPostUrl={(b as any).facebook_post_url}
                />
              ))
            )}
          </div>
        </section>

        <Testimonials />
        <FAQ />
      </main>

      {/* Structured data for SEO */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <BookRequestDialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen} />
      <Footer />
    </>
  );
};

export default Index;
