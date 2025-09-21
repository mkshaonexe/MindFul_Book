import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { useParams, useNavigate } from "react-router-dom";
import { useBooks } from "@/hooks/useBooks";
import type { Book } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";

const BookDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: books, isLoading } = useBooks();
  const { addItem } = useCart();

  if (isLoading) return <div className="container mx-auto px-4 py-10">Loading...</div>;

  const normalize = (s: string) => (s || "").toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
  const book = (books || []).find((b) => normalize(b.title) === slug);

  if (!book) {
    return (
      <>
        <Header onRequestBook={() => navigate("/#request")} />
        <main className="container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2">Book not found</h1>
            <Button onClick={() => navigate("/")}>Back to home</Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const imageSrc = (book as Book).image_url || "/placeholder.svg";

  return (
    <>
      <SEOHead 
        title={`${book.title} by ${book.author} - Mindful book`}
        description={`Buy ${book.title} by ${book.author} online with fast bKash checkout. Price: ৳${book.price}. Fast delivery across Bangladesh.`}
        image={imageSrc.startsWith('http') ? `${imageSrc}?v=2025` : `https://mindfulbook.store${imageSrc}?v=2025`}
        url={`https://mindfulbook.store/book/${slug}`}
        type="book"
      />
      <Header onRequestBook={() => navigate("/#request")} />
      <main className="container mx-auto px-4 py-10 grid gap-6 md:grid-cols-2">
        <div>
          <img src={imageSrc} alt={book.title} className="w-full h-auto rounded-lg border" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{book.title}</h1>
          <div className="text-muted-foreground mt-1">by {book.author}</div>
          <div className="mt-4 text-xl font-bold">৳ {book.price}</div>
          <div className="mt-6 flex gap-2">
            <Button onClick={() => addItem({ id: book.id, title: book.title, price: book.price, image: imageSrc })}>Add to Cart</Button>
            <Button variant="secondary" onClick={() => {
              // Add to cart first, then navigate to checkout (same as home page and shop page)
              addItem({ id: book.id, title: book.title, price: book.price, image: imageSrc });
              navigate("/checkout");
            }}>Buy Now</Button>
          </div>
          {book.description && (
            <p className="mt-6 text-sm leading-6 text-muted-foreground whitespace-pre-line">{book.description}</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default BookDetail;


