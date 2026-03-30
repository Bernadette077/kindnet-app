import { NextResponse } from 'next/server';
// Import your database model here, e.g., import { Comment } from '@/models/Comment';

export async function GET() {
  try {
    // 1. Fetch all your analyzed comments from the DB
    // const allComments = await Comment.find({}); 

    // FOR DEMO PURPOSES: Let's assume this is the data from your DB
    const totalPosts = 45;
    const totalComments = 128;
    const toxicCommentsCount = 5; // Count of items where label !== 'NEUTRAL'
    
    // Calculate percentages
    const safeCount = totalComments - toxicCommentsCount;
    const safePercentage = Math.round((safeCount / totalComments) * 100);

    return NextResponse.json({
      posts: totalPosts,
      comments: totalComments,
      safePercent: safePercentage,
      toxicCount: toxicCommentsCount,
      supportive: 108,
      constructive: 15,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}