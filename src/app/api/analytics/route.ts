import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const cookieStore = await cookies();
    
    // Initialize the server-side client with cookie handling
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

    // 1. Authenticate the user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // 2. Fetch User's own Post IDs to exclude them from bullying metrics
    const { data: userPosts } = await supabase
      .from('posts')
      .select('post_id')
      .eq('author_id', userId);
    
    const userPostIds = userPosts?.map(p => p.post_id) || [];

    // 3. Total Posts written by this user
    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    // 4. Build Comment Query (Comments written by user on OTHER people's posts)
    let commentQuery = supabase
      .from('comments')
      .select('toxicity_score', { count: 'exact' })
      .eq('author_id', userId);

    // ONLY apply the "not in" filter if the user actually has posts
    if (userPostIds.length > 0) {
      commentQuery = commentQuery.not('post_id', 'in', `(${userPostIds.join(',')})`);
    }

    const { data: commentsData, count: totalCommentsCount } = await commentQuery;

    // 5. Calculate Metrics based on your requirements
    // Safe: 0 - 0.30 | Toxic: 0.61 - 1.0 | Constructive: 0.31 - 0.60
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
    });

  } catch (error) {
    console.error("Internal Error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}