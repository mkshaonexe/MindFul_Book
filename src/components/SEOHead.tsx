import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

const SEOHead = ({
  title = "Mindful Book | Buy Online Premium English Motivational Self Help Top Selling Books in Bangladesh COD Delivery MK Shaon",
  description = "Buy premium English motivational self help books online in Bangladesh. Atomic Habits, Think and Grow Rich, Psychology of Money by MK Shaon. Cash on delivery available.",
  image = "https://mindfulbook.store/social-preview.jpg?v=2025",
  url = "https://mindfulbook.store/",
  type = "website"
}: SEOHeadProps) => {
  useEffect(() => {
    // Update title
    document.title = title;

    // Update meta tags
    const updateMetaTag = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    const updateNameTag = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update Open Graph tags
    updateMetaTag('og:title', title);
    updateMetaTag('og:description', description);
    updateMetaTag('og:image', image);
    updateMetaTag('og:url', url);
    updateMetaTag('og:type', type);

    // Update Twitter tags
    updateNameTag('twitter:title', title);
    updateNameTag('twitter:description', description);
    updateNameTag('twitter:image', image);

    // Update regular meta tags
    updateNameTag('description', description);
  }, [title, description, image, url, type]);

  return null; // This component doesn't render anything
};

export default SEOHead;
