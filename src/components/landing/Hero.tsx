import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { useBooks } from "@/hooks/useBooks";
import { Book } from "@/lib/supabase";
import book1 from "@/assets/book-1.jpg";
import book2 from "@/assets/book-2.jpg";
import book3 from "@/assets/book-3.jpg";
import { useEffect, useState } from "react";

interface HeroProps {
  onBuyNow: () => void;
}

const Hero = ({ onBuyNow }: HeroProps) => {
  const { data: books } = useBooks();
  const [api, setApi] = useState<CarouselApi | null>(null);

  const fallbackBooks = [
    { id: 1, image: book1, title: "The Winning Mindset", author: "A. Rahman", price: 450 },
    { id: 2, image: book2, title: "Stories of Bengal", author: "S. Ahmed", price: 380 },
    { id: 3, image: book3, title: "Learn Faster, Grow Smarter", author: "N. Karim", price: 520 },
  ];

  const displayBooks = (
    books?.length
      ? books.map((b, i) => ({
          id: b.id,
          image: (b as Book).image_url || fallbackBooks[i % fallbackBooks.length]?.image || book1,
          title: b.title,
          facebook_post_url: (b as Book).facebook_post_url,
        }))
      : fallbackBooks
  ).slice(0, 10) as Array<{ id: number; image: string; title: string; facebook_post_url?: string }>;

  // Simple autoplay: advance every 3 seconds
  useEffect(() => {
    if (!api) return;
    const interval = setInterval(() => {
      api.scrollNext();
    }, 3000);
    return () => clearInterval(interval);
  }, [api]);

  return (
    <header className="relative overflow-hidden">
      <section className="hero-surface">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
                Discover Your Next Great Read
              </h1>
              <p className="text-lg text-muted-foreground mb-6">
                Curated collection of the finest books across all genres. From timeless classics to contemporary masterpieces.
              </p>
              <div className="flex items-center gap-4">
                <Button variant="hero" size="xl" className="hover-scale pulse" onClick={onBuyNow} aria-label="Buy now with bKash">
                  Buy Now
                </Button>
                <span className="text-sm text-muted-foreground">Limited stock — order today</span>
              </div>
              <div className="mt-6 text-xs text-muted-foreground">
                Secure payment • 7-day return policy • Mobile-first checkout
              </div>
            </div>
            <div className="relative">
              <Carousel opts={{ loop: true, align: "start" }} className="w-full" setApi={setApi}>
                <CarouselContent>
                  {displayBooks.map((b) => (
                    <CarouselItem key={b.id}>
                      <div className="relative">
                        {b.facebook_post_url ? (
                          <a
                            href={b.facebook_post_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open Facebook post for ${b.title}`}
                          >
                            <img
                              src={b.image as string}
                              alt={b.title}
                              loading="lazy"
                              className="rounded-lg border shadow-md w-full h-[380px] object-cover cursor-pointer"
                            />
                          </a>
                        ) : (
                          <img
                            src={b.image as string}
                            alt={b.title}
                            loading="lazy"
                            className="rounded-lg border shadow-md w-full h-[380px] object-cover"
                          />
                        )}
                        <div className="absolute bottom-3 left-3 bg-black/60 text-white px-3 py-1 rounded text-sm">
                          {b.title}
                        </div>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-6" />
                <CarouselNext className="-right-6" />
              </Carousel>
            </div>
          </div>
        </div>
      </section>
    </header>
  );
};

export default Hero;
