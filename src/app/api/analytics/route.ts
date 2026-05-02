import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const cookieStore = await cookies();
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
        },
      }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // 1. Fetch User's own Post IDs to exclude them from bullying metrics
    const { data: userPosts } = await supabase
      .from('posts')
      .select('post_id')
      .eq('author_id', userId);
    
    const userPostIds = userPosts?.map(p => p.post_id) || [];

    // 2. Total Posts written by this user
    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    // 3. Build Comment Query (Updated to include toxicity_category and created_at)
    let commentQuery = supabase
      .from('comments')
      .select('toxicity_score, toxicity_category, created_at', { count: 'exact' })
      .eq('author_id', userId);

    if (userPostIds.length > 0) {
      commentQuery = commentQuery.not('post_id', 'in', `(${userPostIds.join(',')})`);
    }

    const { data: commentsData, count: totalCommentsCount } = await commentQuery;

    // 4. Time-Series and Category Logic
    const dailyToxic: Record<string, number> = {};
    const categoryCounts: Record<string, number> = {};

    commentsData?.forEach(c => {
      // Format date for the Line Graph (e.g., "02 May")
      const date = new Date(c.created_at).toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: 'short' 
      });
      
      // Graph 1: Count Toxic Comments (0.6 - 1.0) over Time
      if (c.toxicity_score !== null && Number(c.toxicity_score) >= 0.6) {
        dailyToxic[date] = (dailyToxic[date] || 0) + 1;
      }

      // Graph 2: Categories of Cyberbullying
      if (c.toxicity_category) {
        categoryCounts[c.toxicity_category] = (categoryCounts[c.toxicity_category] || 0) + 1;
      }
    });

    // Format data for Recharts
    const lineChartData = Object.keys(dailyToxic)
      .map(date => ({ date, count: dailyToxic[date] }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const barChartData = Object.keys(categoryCounts).map(cat => ({ 
      category: cat, 
      count: categoryCounts[cat] 
    }));

    // 5. Existing KPI Calculations
    const safeComments = commentsData?.filter(c => c.toxicity_score !== null && Number(c.toxicity_score) <= 0.30) || [];
    const toxicComments = commentsData?.filter(c => c.toxicity_score !== null && Number(c.toxicity_score) >= 0.61) || [];
    const constructiveComments = commentsData?.filter(c => c.toxicity_score > 0.30 && Number(c.toxicity_score) < 0.61) || [];

    const totalCount = totalCommentsCount || 0;
    const safePercentage = totalCount > 0 ? Math.round((safeComments.length / totalCount) * 100) : 0;

    return NextResponse.json({
      posts: postCount || 0,
      comments: totalCount,
      safePercent: safePercentage,
      safeCount: safeComments.length,
      toxicCount: toxicComments.length,
      supportive: safeComments.length,
      constructive: constructiveComments.length,
      // New data for your graphs
      lineChartData,
      barChartData
    });

  } catch (error) {
    console.error("Internal Error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}