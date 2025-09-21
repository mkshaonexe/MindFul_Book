// Visitor tracking hook - Internal database tracking only (not Meta pixel)
// This tracks visitors in internal database for business analytics
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { db } from '@/lib/supabase';

// Generate unique visitor ID
const generateVisitorId = (): string => {
  // Try to get existing visitor ID from localStorage
  const existingId = localStorage.getItem('visitor_id');
  if (existingId) return existingId;
  
  // Generate new visitor ID using timestamp + random string
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 15);
  const visitorId = `visitor_${timestamp}_${random}`;
  
  localStorage.setItem('visitor_id', visitorId);
  return visitorId;
};

// Get device type
const getDeviceType = (): string => {
  const userAgent = navigator.userAgent.toLowerCase();
  if (userAgent.includes('mobile') || userAgent.includes('android') || userAgent.includes('iphone')) {
    return 'mobile';
  } else if (userAgent.includes('tablet') || userAgent.includes('ipad')) {
    return 'tablet';
  }
  return 'desktop';
};

// Get browser name
const getBrowserName = (): string => {
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  return 'Unknown';
};

// Generate session ID
const generateSessionId = (): string => {
  const sessionId = sessionStorage.getItem('session_id');
  if (sessionId) return sessionId;
  
  const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  sessionStorage.setItem('session_id', newSessionId);
  return newSessionId;
};

export const useVisitorTracking = () => {
  const location = useLocation();
  const [visitorId] = useState(() => generateVisitorId());
  const [sessionId] = useState(() => generateSessionId());

  // Track visitor on first load (temporarily disabled until DB setup)
  useEffect(() => {
    const trackVisitor = async () => {
      try {
        const visitorData = {
          visitorId,
          userAgent: navigator.userAgent,
          deviceType: getDeviceType(),
          browser: getBrowserName(),
          referrer: document.referrer || undefined,
        };

        // Temporarily disabled - uncomment after running VISITOR_TRACKING_DB_SETUP.sql
        // await db.recordVisitor(visitorData);
        console.log('Visitor tracking (disabled):', visitorData);
      } catch (error) {
        console.error('Failed to track visitor:', error);
      }
    };

    trackVisitor();
  }, [visitorId]);

  // Track page visits (temporarily disabled until DB setup)
  useEffect(() => {
    const trackPageVisit = async () => {
      try {
        const visitData = {
          visitorId,
          pagePath: location.pathname + location.search,
          pageTitle: document.title,
          sessionId,
        };

        // Temporarily disabled - uncomment after running VISITOR_TRACKING_DB_SETUP.sql
        // await db.recordPageVisit(visitData);
        console.log('Page visit tracking (disabled):', visitData);
      } catch (error) {
        console.error('Failed to track page visit:', error);
      }
    };

    trackPageVisit();
  }, [location, visitorId, sessionId]);

  return {
    visitorId,
    sessionId,
  };
};

export default useVisitorTracking;
