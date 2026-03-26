'use client';

import { useEffect } from 'react';
import { trackVisitor } from '@/app/actions/analytics';

export default function VisitorTelemetry() {
  useEffect(() => {
    // Only run this on initial load
    if (typeof window === 'undefined') return;

    // Track visitor immediately (server will use IP-based geolocation as fallback)
    // This ensures the visitor is tracked even if geolocation fails
    const trackWithFallback = () => {
      // Try to get location, but don't block the experience if it fails
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            trackVisitor({ lat: latitude, long: longitude });
          },
          (error) => {
            // Silently fail - server will use IP-based geolocation
            // This prevents console errors from cluttering the browser console
            trackVisitor({ lat: undefined, long: undefined });
          },
          {
            enableHighAccuracy: false, // Use WiFi/cellular, not GPS (faster)
            timeout: 2000, // Fail fast after 2 seconds
            maximumAge: 300000, // Cache for 5 minutes if available
          }
        );
      } else {
        // If geolocation not supported, just track with IP
        trackVisitor({ lat: undefined, long: undefined });
      }
    };

    // Use setTimeout to ensure this runs after the page is fully interactive
    // This prevents blocking the initial page load
    const timeoutHandle = setTimeout(trackWithFallback, 500);

    // Cleanup
    return () => clearTimeout(timeoutHandle);
  }, []);

  return null; // This component renders nothing
}
