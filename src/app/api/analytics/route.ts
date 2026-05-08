import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse, NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'ALL'; 
    
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) { return cookieStore.get(name)?.value; },
        },
      }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = user.id;

    // --- DATE LOGIC ---
    const now = new Date(); 
    let startDate = new Date(now);
    let endDate = new Date(now);

    if (period === '7D') {
      startDate.setDate(now.getDate() - 13); 
      endDate.setDate(now.getDate() - 7);
    } else if (period === '1M') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    } else if (period === '1Y') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      startDate.setDate(now.getDate() - 6);
    }

    // 1. Fetch Main Data
    const { data: commentsData } = await supabase
      .from('comments')
      .select('toxicity_score, toxicity_category, created_at')
      .eq('author_id', userId)
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    // 2. Trend Logic
    const lineChartData = [];
    if (period === '1M') {
      const daysInMonth = endDate.getDate(); 
      for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth(), i);
        const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const toxic = commentsData?.filter(c => new Date(c.created_at).toDateString() === d.toDateString() && Number(c.toxicity_score) >= 0.31).length || 0;
        const safe = commentsData?.filter(c => new Date(c.created_at).toDateString() === d.toDateString() && Number(c.toxicity_score) <= 0.30).length || 0;
        lineChartData.push({ date: label, toxic, safe });
      }
    } else if (period === '1Y') {
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const label = d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        const toxic = commentsData?.filter(c => {
          const cDate = new Date(c.created_at);
          return cDate.getMonth() === d.getMonth() && cDate.getFullYear() === d.getFullYear() && Number(c.toxicity_score) >= 0.31;
        }).length || 0;
        const safe = commentsData?.filter(c => {
          const cDate = new Date(c.created_at);
          return cDate.getMonth() === d.getMonth() && cDate.getFullYear() === d.getFullYear() && Number(c.toxicity_score) <= 0.30;
        }).length || 0;
        lineChartData.push({ date: label, toxic, safe });
      }
    } else {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(endDate);
        d.setDate(endDate.getDate() - i);
        const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
        const toxic = commentsData?.filter(c => new Date(c.created_at).toDateString() === d.toDateString() && Number(c.toxicity_score) >= 0.31).length || 0;
        const safe = commentsData?.filter(c => new Date(c.created_at).toDateString() === d.toDateString() && Number(c.toxicity_score) <= 0.30).length || 0;
        lineChartData.push({ date: label, toxic, safe });
      }
    }

    // 3. Centralized Metric Calculations
    const totalSafe = commentsData?.filter(c => Number(c.toxicity_score) <= 0.30).length || 0;
    const totalToxic = commentsData?.filter(c => Number(c.toxicity_score) >= 0.31).length || 0;
    const totalConstructive = commentsData?.filter(c => Number(c.toxicity_score) > 0.30 && Number(c.toxicity_score) < 0.61).length || 0;

    // 4. Bar Chart Category Logic
    const categoryDefinition = [
      { label: "Neutral", dbKey: "NEUTRAL" },
      { label: "Threat", dbKey: "THREAT" }, 
      { label: "Insult", dbKey: "INSULT" },
      { label: "Curse", dbKey: "CURSE" }, 
      { label: "Exclusion", dbKey: "EXCLUSION" },
      { label: "Defamation", dbKey: "DEFAMATION" }, 
      { label: "Sexual", dbKey: "SEXUAL" },
      { label: "Racist", dbKey: "RACIST" }
    ];

    const barChartData = categoryDefinition.map(cat => ({
      category: cat.label,
      count: commentsData?.filter(c => {
        const score = Number(c.toxicity_score);
        const categoryFromDB = c.toxicity_category?.toUpperCase();
        if (cat.dbKey === "NEUTRAL") return score <= 0.30; 
        return categoryFromDB === cat.dbKey && score >= 0.31;
      }).length || 0
    }));

    // --- 5. VICTIM & BULLY TENDENCY RATIOS ---

    // A. VICTIM TENDENCY: Others commenting on MY posts
    const { data: victimData } = await supabase
      .from('comments')
      .select(`
        toxicity_score, 
        toxicity_category, 
        post_id, 
        author_id,
        profiles(id, account_tag, avatar_url), 
        posts!inner(author_id, caption, image_url)
      `)
      .eq('posts.author_id', userId)
      .not('author_id', 'eq', userId);

    const vData = victimData || [];
    const vToxic = vData.filter(c => Number(c.toxicity_score) >= 0.31);

    // Logic: Sum of toxic / Total comments on posts where those toxic comments are located
    const toxicPostIds = Array.from(new Set(vToxic.map(c => c.post_id)));
    const totalCommentsOnAffectedPosts = vData.filter(c => toxicPostIds.includes(c.post_id)).length;
    const victimScore = totalCommentsOnAffectedPosts > 0 ? vToxic.length / totalCommentsOnAffectedPosts : 0;

    // B. BULLY TENDENCY: Me commenting on OTHERS' posts
    const { data: bullyData } = await supabase
      .from('comments')
      .select(`
        toxicity_score, 
        toxicity_category, 
        post_id, 
        author_id, 
        posts!inner(
          author_id, 
          caption, 
          image_url, 
          profiles(id, account_tag, avatar_url)
        )
      `)
      .eq('author_id', userId)
      .not('posts.author_id', 'eq', userId);

    const bData = bullyData || [];
    const bToxic = bData.filter(c => Number(c.toxicity_score) >= 0.31);

    const uniquePostsCommentedOn = Array.from(new Set(bData.map(c => c.post_id))).length;

    // Logic: Sum of toxic I wrote / Total comments in all their posts that I wrote on
    const bulliedPostIds = Array.from(new Set(bToxic.map(c => c.post_id)));
    const totalCommentsOnBulliedPosts = bData.filter(c => bulliedPostIds.includes(c.post_id)).length;
    const bullyScore = totalCommentsOnBulliedPosts > 0 ? bToxic.length / totalCommentsOnBulliedPosts : 0;

    // --- RADAR DATA GENERATOR HELPER ---
    const generateRadarData = (comments: any[]) => {
      const categories = ["Threat", "Insult", "Curse", "Exclusion", "Defamation", "Sexual", "Racist"];
      
      // Calculate the max value to scale the radar (minimum 5 for better visibility)
      const counts = categories.map(cat => 
        comments.filter(c => c.toxicity_category?.toUpperCase() === cat.toUpperCase()).length
      );
      const maxVal = Math.max(...counts, 5);

      return categories.map((cat, index) => ({
        subject: cat,
        A: counts[index],
        fullMark: maxVal + 2,
      }));
    };

    // --- HELPER 1: Group by POST (Original) ---
    const getTopSources = (comments: any[], limit: number | null = null) => {
      // Group comments by post_id
      const grouped = comments.reduce((acc: any, comment: any) => {
        const postId = comment.post_id;
        if (!acc[postId]) {
          acc[postId] = { 
            title: comment.posts?.caption || "Untitled Post", 
            image_url: comment.posts?.image_url || null,
            count: 0,
            id: postId 
          };
        }
        acc[postId].count++;
        return acc;
      }, {});

      const sorted = Object.values(grouped)
        .sort((a: any, b: any) => b.count - a.count)

      return limit ? sorted.slice(0, limit) : sorted;
    };

    // --- HELPER 2: Group by USER (Updated to remove 0 counts) ---
const getTopInteractants = (comments: any[], isBullyView: boolean) => {
  const grouped = comments.reduce((acc: any, c: any) => {
    // 1. FIRST check if this specific comment is actually toxic (>= 0.31)
    // If it's safe, we ignore it entirely for this specific "Agitator/Victim" list
    if (Number(c.toxicity_score) < 0.31) return acc;

    const otherUser = isBullyView ? c.posts?.profiles : c.profiles;
    const targetUserId = otherUser?.id;
    
    if (!targetUserId) return acc;

    if (!acc[targetUserId]) {
      acc[targetUserId] = { 
        id: targetUserId, 
        tag: otherUser.account_tag, 
        avatar: otherUser.avatar_url, 
        toxicCount: 0 
      };
    }
    
    acc[targetUserId].toxicCount++;
    return acc;
  }, {});

  // 2. Final filter to ensure no 0-count users sneak through
  return Object.values(grouped)
    .filter((u: any) => u.toxicCount > 0) 
    .sort((a: any, b: any) => b.toxicCount - a.toxicCount)
    .slice(0, 5); 
};

    // --- FINAL RESPONSE ---
    return NextResponse.json({
      posts: postCount,
      comments: commentsData?.length || 0,
      safePercent: Math.round((totalSafe / (commentsData?.length || 1)) * 100),
      toxicCount: totalToxic,
      safeCount: totalSafe,
      supportive: totalSafe, 
      constructive: totalConstructive,
      lineChartData,
      barChartData,
      bullyScore,
      victimScore,
      // These keys must match the frontend exactly
      victimToxicCount: vToxic.length,
      victimTotalInteractions: totalCommentsOnAffectedPosts,
      bullyToxicCount: bToxic.length,
      bullyTotalInteractions: totalCommentsOnBulliedPosts,
      bullyPostsCount: uniquePostsCommentedOn,
      victimRadar: generateRadarData(vData),
      bullyRadar: generateRadarData(bData),
      // Dashboard view (Top 3)
      victimPosts: getTopSources(vToxic, 3), 
      bullyPosts: getTopSources(bToxic, 3),
      // Drawer view (Full List)
      victimPostsFull: getTopSources(vToxic), 
      bullyPostsFull: getTopSources(bToxic),
      // USER-BASED LISTS (For the new Social Impact Section)
      bullyUsers: getTopInteractants(bData, true),  // People you target
      victimUsers: getTopInteractants(vData, false), // People targeting you
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}