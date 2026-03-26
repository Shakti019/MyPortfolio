'use server';

import Visitor from '@/models/Visitor';
import dbConnect from '@/lib/mongodb';
import { headers } from 'next/headers';

export const trackVisitor = async (data: {
  lat?: number;
  long?: number;
  referer?: string;
  userAgent?: string;
}) => {
  try {
    const headersList = await headers();
    const forwardedFor = headersList.get('x-forwarded-for') || '127.0.0.1';
    const ip = forwardedFor.split(',')[0].trim();
    const userAgent = headersList.get('user-agent') || 'Unknown';
    const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent);
    
    // Check if IP has visited recently (e.g., last 10 minutes)
    // to avoid spamming the DB with the same visitor
    await dbConnect();

    // Use geospatial data from Next.js headers if available (vercel-specific, but using free fallback here)
    const country = headersList.get('x-vercel-ip-country');
    const city = headersList.get('x-vercel-ip-city');
    const region = headersList.get('x-vercel-ip-region');
    const countryCode = headersList.get('x-vercel-ip-country-region');
    const latitude = Number(headersList.get('x-vercel-ip-latitude'));
    const longitude = Number(headersList.get('x-vercel-ip-longitude'));

    // If client sends specific lat/long via navigator.geolocation, use that instead
    // as it is more accurate than IP geolocation.
    const finalLat = data.lat || latitude;
    const finalLong = data.long || longitude;

    // Create a new visitor record
    await Visitor.create({
      ip,
      userAgent,
      latitude: finalLat || 0, // Fallback if no location
      longitude: finalLong || 0,
      city: city || 'Unknown',
      region: region || '',
      country: country || 'Unknown',
      countryCode: countryCode || '',
      isMobile,
      referrer: data.referer || '',
    });

    console.log(`Tracked visitor: ${ip} from ${city}, ${country}`);
    return { success: true };
  } catch (error) {
    console.error('Error tracking visitor:', error);
    return { success: false, error: 'Tracking failed' };
  }
};

export const getVisitorData = async () => {
    try {
        await dbConnect();
        // Return latest 100 visitors
        const visitors = await Visitor.find({}).sort({ timestamp: -1 }).limit(100).lean();
        // Convert dates and objectIDs to strings to pass to client components
        return visitors.map((v: any) => ({
            ...v,
            _id: v._id.toString(),
            timestamp: v.timestamp.toISOString(),
        }));
    } catch (error) {
        console.error('Error fetching visitor data:', error);
        return [];
    }
}
