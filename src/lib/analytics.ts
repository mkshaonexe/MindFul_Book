// Analytics System - Meta Pixel tracking removed
// All tracking functions now no-op to maintain compatibility

declare global {
  interface Window {
    fbq: any;
    gtag: any;
    dataLayer: any[];
  }
}

// No-op functions to maintain API compatibility while removing Meta pixel tracking

// Initialize Meta Pixel - now disabled
export const initMetaPixel = () => {
  // Meta pixel initialization removed - function now does nothing
  console.log('Meta pixel tracking disabled');
};

// User Identification and Tracking - now disabled
export const identifyUser = (userId: string, userData: {
  email?: string;
  phone?: string;
  name?: string;
  city?: string;
  country?: string;
}) => {
  // User identification removed - function now does nothing
  console.log('User identification disabled');
};

// Page View Tracking - now disabled
export const trackPageView = (pageName: string, customData?: Record<string, any>) => {
  // Page view tracking removed - function now does nothing
  console.log('Page view tracking disabled');
};

// Product View Tracking - now disabled
export const trackProductView = (productData: {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
}) => {
  // Product view tracking removed - function now does nothing
  console.log('Product view tracking disabled');
};

// Add to Cart Tracking - now disabled
export const trackAddToCart = (productData: {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  currency: string;
}) => {
  // Add to cart tracking removed - function now does nothing
  console.log('Add to cart tracking disabled');
};

// Initiate Checkout Tracking - now disabled
export const trackInitiateCheckout = (cartData: {
  total: number;
  currency: string;
  num_items: number;
  content_ids: string[];
  content_category: string;
}) => {
  // Checkout tracking removed - function now does nothing
  console.log('Checkout tracking disabled');
};

// Purchase Tracking - now disabled
export const trackPurchase = (orderData: {
  orderId: string;
  total: number;
  currency: string;
  num_items: number;
  content_ids: string[];
  content_category: string;
  payment_method: string;
  shipping_address?: string;
}) => {
  // Purchase tracking removed - function now does nothing
  console.log('Purchase tracking disabled');
};

// Lead Generation Tracking - now disabled
export const trackLead = (leadData: {
  value?: number;
  currency?: string;
  content_name?: string;
  content_category?: string;
}) => {
  // Lead tracking removed - function now does nothing
  console.log('Lead tracking disabled');
};

// Custom Event Tracking - now disabled
export const trackCustomEvent = (eventName: string, customData?: Record<string, any>) => {
  // Custom event tracking removed - function now does nothing
  console.log('Custom event tracking disabled');
};

// Search Tracking - now disabled
export const trackSearch = (searchData: {
  search_string: string;
  content_category?: string;
}) => {
  // Search tracking removed - function now does nothing
  console.log('Search tracking disabled');
};

// Wishlist Tracking - now disabled
export const trackAddToWishlist = (productData: {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: string;
}) => {
  // Wishlist tracking removed - function now does nothing
  console.log('Wishlist tracking disabled');
};

// User Engagement Tracking - now disabled
export const trackEngagement = (engagementType: string, customData?: Record<string, any>) => {
  // Engagement tracking removed - function now does nothing
  console.log('Engagement tracking disabled');
};

// Retargeting Audience Creation - now disabled
export const createRetargetingAudience = (audienceData: {
  name: string;
  description: string;
  event_source: string;
  event_name: string;
  retention_days: number;
}) => {
  // Retargeting audience creation removed - function now does nothing
  console.log('Retargeting audience creation disabled');
};

// Enhanced Ecommerce Tracking - now disabled
export const trackEcommerceEvent = (eventType: string, ecommerceData: any) => {
  // Ecommerce event tracking removed - function now does nothing
  console.log('Ecommerce event tracking disabled');
};

// Analytics initialization removed - no longer initializes anything