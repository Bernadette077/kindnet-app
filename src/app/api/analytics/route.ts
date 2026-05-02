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

    // 1. Authenticate user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // 2. Map User's Post IDs to exclude them (analyzing behavior on OTHERS' posts)
    const { data: userPosts } = await supabase
      .from('posts')
      .select('post_id')
      .eq('author_id', userId);
    
    const userPostIds = userPosts?.map(p => p.post_id) || [];

    // 3. Count total posts written by user
    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    // 4. Fetch comments written by user on OTHERS' posts
    let commentQuery = supabase
      .from('comments')
      .select('toxicity_score, toxicity_category, created_at')
      .eq('author_id', userId);

    if (userPostIds.length > 0) {
      commentQuery = commentQuery.not('post_id', 'in', `(${userPostIds.join(',')})`);
    }

    const { data: commentsData } = await commentQuery;

    // 5. 7-Day Trend Logic (Strictly ending Saturday, May 2)
    const lineChartData = [];
    const today = new Date('2026-05-02'); 
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateLabel = d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
      const compareStr = d.toLocaleDateString('en-GB');

      const count = commentsData?.filter(c => {
        const cDate = new Date(c.created_at).toLocaleDateString('en-GB');
        return cDate === compareStr && c.toxicity_score !== null && Number(c.toxicity_score) >= 0.61;
      }).length || 0;

      lineChartData.push({ date: dateLabel, count });
    }

    // 6. Cyberbullying Comments Category Mapping
    // This allows your code to stay "clean" while the DB keeps using strings
    const categoryDefinition = [
      { id: 1, label: "Threat", dbKey: "THREAT" },
      { id: 2, label: "Insult", dbKey: "INSULT" },
      { id: 3, label: "Curse", dbKey: "CURSE" },
      { id: 4, label: "Exclusion", dbKey: "EXCLUSION" },
      { id: 5, label: "Defamation", dbKey: "DEFAMATION" },
      { id: 6, label: "Sexual", dbKey: "SEXUAL" },
      { id: 7, label: "Racist", dbKey: "RACIST" }
    ];

    const barChartData = categoryDefinition.map(cat => ({
      category: cat.label,
      // This filters your actual data against the definition
      count: commentsData?.filter(c => c.toxicity_category?.toUpperCase() === cat.dbKey).length || 0
    }));

    // 7. Metric Calculations
    const safeComments = commentsData?.filter(c => c.toxicity_score !== null && Number(c.toxicity_score) <= 0.30) || [];
    const toxicComments = commentsData?.filter(c => c.toxicity_score !== null && Number(c.toxicity_score) >= 0.61) || [];
    const constructiveComments = commentsData?.filter(c => 
      Number(c.toxicity_score) > 0.30 && Number(c.toxicity_score) < 0.61
    ) || [];

    const totalCommentsCount = commentsData?.length || 0;
    const safePercentage = totalCommentsCount > 0 ? Math.round((safeComments.length / totalCommentsCount) * 100) : 100;

    return NextResponse.json({
      posts: postCount || 0,
      comments: totalCommentsCount,
      safePercent: safePercentage,
      safeCount: safeComments.length,
      toxicCount: toxicComments.length,
      supportive: safeComments.length,
      constructive: constructiveComments.length,
      lineChartData,
      barChartData
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}