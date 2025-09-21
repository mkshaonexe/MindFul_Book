import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { TRACKING_CONFIG } from "@/config/tracking";

interface BookCardProps {
  id: string;
  image: string;
  title: string;
  author: string;
  price: string;
  originalPrice?: string;
  discountLabel?: string;
  onBuy: () => void;
  onAddToCart?: () => void;
  facebookPostUrl?: string;
}

const BookCardWithTracking = ({ 
  id, 
  image, 
  title, 
  author, 
  price, 
  originalPrice, 
  discountLabel, 
  onBuy, 
  onAddToCart, 
  facebookPostUrl 
}: BookCardProps) => {
  const [clicked, setClicked] = useState(false);
  const analytics = useAnalytics();

  const handleClick = () => {
    setClicked(true);
    setTimeout(() => setClicked(false), 250);
    
    // Track product view when card is clicked
    analytics.trackProduct({
      id,
      name: title,
      category: 'books',
      price: parseFloat(price.replace(/[^\d.]/g, '')),
      currency: 'BDT',
    });
    
    onBuy();
  };

  const handleCardClick = () => {
    // Track product view when card is clicked
    analytics.trackProduct({
      id,
      name: title,
      category: 'books',
      price: parseFloat(price.replace(/[^\d.]/g, '')),
      currency: 'BDT',
    });
    
    const slug = (title || "").toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
    window.location.href = `/${slug}`;
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      // Track add to cart event
      analytics.trackCartAddition({
        id,
        name: title,
        category: 'books',
        price: parseFloat(price.replace(/[^\d.]/g, '')),
        quantity: 1,
        currency: 'BDT',
      });
      
      onAddToCart();
    }
  };

  const handleWishlist = () => {
    // Track wishlist addition
    analytics.trackWishlist({
      id,
      name: title,
      category: 'books',
      price: parseFloat(price.replace(/[^\d.]/g, '')),
      currency: 'BDT',
    });
    
    // You can implement wishlist functionality here
    console.log('Added to wishlist:', title);
  };

  return (
    <Card className="glass-card h-full flex flex-col animate-fade-in">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{title}</CardTitle>
          {discountLabel && (
            <Badge className="shrink-0" variant="secondary">{discountLabel}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent
        className="flex-1 cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardClick();
          }
        }}
        aria-label={`Open details for ${title}`}
      >
        <img
          src={image}
          alt={`${title} by ${author}`}
          loading="lazy"
          className={`w-full h-56 object-cover rounded-md border ${clicked ? 'animate-scale-in' : ''} hover-scale`}
        />
        <div className="mt-3 text-sm text-muted-foreground">by {author}</div>
        <div className="mt-1">
          {originalPrice ? (
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-muted-foreground line-through">{originalPrice}</span>
              <span className="font-semibold">{price}</span>
            </div>
          ) : (
            <span className="font-semibold">{price}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="mt-auto grid grid-cols-3 gap-2">
        <Button 
          variant="outline" 
          className="w-full hover-scale" 
          onClick={handleWishlist}
          aria-label={`Add ${title} to wishlist`}
        >
          ♡
        </Button>
        <Button 
          variant="secondary" 
          className="w-full hover-scale" 
          onClick={handleAddToCart}
          aria-label={`Add ${title} to cart`}
        >
          Add to Cart
        </Button>
        <Button 
          variant="default" 
          className="w-full hover-scale" 
          onClick={handleClick}
          aria-label={`Buy ${title}`}
        >
          Buy Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default BookCardWithTracking;
