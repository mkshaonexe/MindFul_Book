import { useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  trackPageView,
  trackProductView,
  trackAddToCart,
  trackInitiateCheckout,
  trackPurchase,
  trackLead,
  trackCustomEvent,
  trackSearch,
  trackAddToWishlist,
  trackEngagement,
  trackEcommerceEvent,
  identifyUser,
} from '@/lib/analytics';

// Analytics hook - now with disabled tracking (no-op functions)
export const useAnalytics = () => {
  const location = useLocation();

  // Auto-track page views - now disabled
  useEffect(() => {
    // Page view tracking disabled - no longer tracks anything
    console.log('Page view tracking disabled');
  }, [location]);

  // All tracking functions now no-op but maintain same API for compatibility
  const trackProduct = useCallback((productData: {
    id: string;
    name: string;
    category: string;
    price: number;
    currency: string;
  }) => {
    trackProductView(productData); // No-op function
  }, []);

  const trackCartAddition = useCallback((productData: {
    id: string;
    name: string;
    category: string;
    price: number;
    quantity: number;
    currency: string;
  }) => {
    trackAddToCart(productData); // No-op function
  }, []);

  const trackCheckoutStart = useCallback((cartData: {
    total: number;
    currency: string;
    num_items: number;
    content_ids: string[];
    content_category: string;
  }) => {
    trackInitiateCheckout(cartData); // No-op function
  }, []);

  const trackOrderComplete = useCallback((orderData: {
    orderId: string;
    total: number;
    currency: string;
    num_items: number;
    content_ids: string[];
    content_category: string;
    payment_method: string;
    shipping_address?: string;
  }) => {
    trackPurchase(orderData); // No-op function
  }, []);

  const trackLeadGeneration = useCallback((leadData: {
    value?: number;
    currency?: string;
    content_name?: string;
    content_category?: string;
  }) => {
    trackLead(leadData); // No-op function
  }, []);

  const trackCustom = useCallback((eventName: string, customData?: Record<string, any>) => {
    trackCustomEvent(eventName, customData); // No-op function
  }, []);

  const trackSearchQuery = useCallback((searchData: {
    search_string: string;
    content_category?: string;
  }) => {
    trackSearch(searchData); // No-op function
  }, []);

  const trackWishlist = useCallback((productData: {
    id: string;
    name: string;
    category: string;
    price: number;
    currency: string;
  }) => {
    trackAddToWishlist(productData); // No-op function
  }, []);

  const trackUserEngagement = useCallback((engagementType: string, customData?: Record<string, any>) => {
    trackEngagement(engagementType, customData); // No-op function
  }, []);

  const trackEcommerce = useCallback((eventType: string, ecommerceData: any) => {
    trackEcommerceEvent(eventType, ecommerceData); // No-op function
  }, []);

  const identifyUserData = useCallback((userId: string, userData: {
    email?: string;
    phone?: string;
    name?: string;
    city?: string;
    country?: string;
  }) => {
    identifyUser(userId, userData); // No-op function
  }, []);

  return {
    // Page tracking - all disabled but API maintained
    trackPageView,
    
    // Product tracking - all disabled but API maintained
    trackProduct,
    trackCartAddition,
    trackWishlist,
    
    // Conversion tracking - all disabled but API maintained
    trackCheckoutStart,
    trackOrderComplete,
    trackLeadGeneration,
    
    // User behavior tracking - all disabled but API maintained
    trackSearchQuery,
    trackUserEngagement,
    trackEcommerce,
    
    // User identification - disabled but API maintained
    identifyUserData,
    
    // Custom tracking - disabled but API maintained
    trackCustom,
  };
};