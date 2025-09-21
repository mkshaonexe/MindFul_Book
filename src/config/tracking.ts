// Tracking Configuration - Meta Pixel Disabled
export const TRACKING_CONFIG = {
  // Meta Pixel Configuration - DISABLED
  META_PIXEL_ID: '', // Meta pixel tracking removed
  
  // Google Analytics (Optional)
  GA_MEASUREMENT_ID: import.meta.env.VITE_GA_MEASUREMENT_ID,
  
  // Other Tracking Services (Optional)
  HOTJAR_ID: import.meta.env.VITE_HOTJAR_ID,
  CLARITY_ID: import.meta.env.VITE_CLARITY_ID,
  
  // App Configuration
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Mindfulbook',
  APP_URL: import.meta.env.VITE_APP_URL || 'https://yourdomain.com',
  
  // Tracking Features - Meta Pixel Disabled
  ENABLE_META_PIXEL: false,  // Disabled - Meta pixel tracking removed
  ENABLE_GOOGLE_ANALYTICS: false,
  ENABLE_HOTJAR: false,
  ENABLE_CLARITY: false,
  
  // Privacy Settings
  RESPECT_DNT: true, // Respect Do Not Track
  ANONYMOUS_IP: true, // Anonymize IP addresses
  CONSENT_REQUIRED: false, // GDPR consent required
  
  // Retargeting Settings
  RETARGETING_ENABLED: true,
  LOOKBACK_WINDOW_DAYS: 180,
  MINIMUM_ENGAGEMENT_SCORE: 0.1,
  
  // Event Tracking
  TRACK_PAGE_VIEWS: true,
  TRACK_PRODUCT_VIEWS: true,
  TRACK_CART_ACTIONS: true,
  TRACK_PURCHASES: true,
  TRACK_LEADS: true,
  TRACK_SEARCHES: true,
  TRACK_ENGAGEMENT: true,
  
  // Custom Events
  CUSTOM_EVENTS: {
    BOOK_REQUEST: 'book_request',
    COUPON_APPLIED: 'coupon_applied',
    PAYMENT_METHOD_SELECTED: 'payment_method_selected',
    DELIVERY_ADDRESS_ENTERED: 'delivery_address_entered',
    ORDER_TRACKING_VIEWED: 'order_tracking_viewed',
    FAQ_VIEWED: 'faq_viewed',
    TESTIMONIAL_VIEWED: 'testimonial_viewed',
    CONTACT_FORM_SUBMITTED: 'contact_form_submitted',
  },
  
  // Conversion Values
  CONVERSION_VALUES: {
    BOOK_REQUEST: 10,
    COUPON_APPLIED: 5,
    CART_ADDITION: 15,
    CHECKOUT_START: 25,
    PURCHASE: 100,
    LEAD_GENERATION: 20,
  },
  
  // Audience Segments
  AUDIENCE_SEGMENTS: {
    BOOK_BROWSERS: 'book_browsers',
    CART_ABANDONERS: 'cart_abandoners',
    PURCHASE_COMPLETERS: 'purchase_completers',
    RETURNING_CUSTOMERS: 'returning_customers',
    HIGH_VALUE_CUSTOMERS: 'high_value_customers',
    NEW_VISITORS: 'new_visitors',
    ENGAGED_USERS: 'engaged_users',
  },
};

// Environment check
export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;

// Validate configuration - Meta pixel validation removed
export const validateTrackingConfig = () => {
  const errors: string[] = [];
  
  // Meta pixel validation removed since tracking is disabled
  
  if (errors.length > 0) {
    console.warn('Tracking Configuration Issues:', errors);
    return false;
  }
  
  return true;
};

// Get tracking status - Meta pixel always disabled
export const getTrackingStatus = () => {
  return {
    metaPixel: false, // Always disabled - Meta pixel tracking removed
    googleAnalytics: TRACKING_CONFIG.ENABLE_GOOGLE_ANALYTICS && !!TRACKING_CONFIG.GA_MEASUREMENT_ID,
    hotjar: TRACKING_CONFIG.ENABLE_HOTJAR && !!TRACKING_CONFIG.HOTJAR_ID,
    clarity: TRACKING_CONFIG.ENABLE_CLARITY && !!TRACKING_CONFIG.CLARITY_ID,
  };
};
