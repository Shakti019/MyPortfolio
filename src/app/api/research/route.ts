import { getResearch, getAllResearch } from '@/app/actions/portfolio';
import { auth } from '@/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    // If authenticated, return all research (including hidden)
    if (session) {
      const allResearch = await getAllResearch();
      if (allResearch.error) {
        return NextResponse.json({ error: allResearch.error }, { status: 500 });
      }
      return NextResponse.json(allResearch);
    }
    
    // If not authenticated, return only visible research
    const visibleResearch = await getResearch();
    return NextResponse.json(visibleResearch);
  } catch (error) {
    console.error('Research API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch research' }, { status: 500 });
  }
}
