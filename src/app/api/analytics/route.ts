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

    // --- 5. BULLY & VICTIM TENDENCY RATIOS & DETAILED POSTS ---

    // Bully (Outgoing): User's comments on ALL posts + include content and post titles
    const { data: allUserComments } = await supabase
      .from('comments')
      .select('toxicity_score, toxicity_category, content, post_id, posts(caption)')
      .eq('author_id', userId);

    // Victim (Incoming): Others' comments on User's posts + include content and post titles
    const { data: allIncomingComments } = await supabase
      .from('comments')
      .select('toxicity_score, toxicity_category, content, post_id, posts!inner(caption, author_id)')
      .eq('posts.author_id', userId)
      .not('author_id', 'eq', userId);

    const outComments = allUserComments || [];
    const inComments = allIncomingComments || [];

    const outBully = outComments.filter(c => Number(c.toxicity_score) >= 0.31);
    const inBully = inComments.filter(c => Number(c.toxicity_score) >= 0.31);

    // 0-1 Ratios
    const bullyScore = outComments.length > 0 ? outBully.length / outComments.length : 0;
    const victimScore = inComments.length > 0 ? inBully.length / inComments.length : 0;

    // Helper to group comments by post for the drill-down list
    const formatPostList = (data: any[]) => {
      const grouped = data.reduce((acc: any, curr: any) => {
        const pid = curr.post_id;
        if (!acc[pid]) {
          acc[pid] = { 
            id: pid, 
            title: curr.posts?.caption || "Thread Discussion", 
            comments: [] 
          };
        }
        acc[pid].comments.push({ 
          content: curr.content, 
          score: curr.toxicity_score, 
          cat: curr.toxicity_category 
        });
        return acc;
      }, {});
      return Object.values(grouped);
    };

    const radarCategories = ["THREAT", "INSULT", "CURSE", "EXCLUSION", "DEFAMATION", "SEXUAL", "RACIST"];
    const formatRadarData = (dataset: any[]) => radarCategories.map(cat => ({
      subject: cat.charAt(0) + cat.slice(1).toLowerCase(),
      A: dataset.filter(c => c.toxicity_category?.toUpperCase() === cat).length || 0,
      fullMark: 5 
    }));

    // --- FINAL SINGLE RETURN ---
    return NextResponse.json({
      posts: postCount || 0,
      comments: commentsData?.length || 0,
      safePercent: (commentsData && commentsData.length > 0) ? Math.round((totalSafe / commentsData.length) * 100) : 100,
      safeCount: totalSafe,
      toxicCount: totalToxic,
      supportive: totalSafe,
      constructive: totalConstructive,
      lineChartData,
      barChartData,
      bullyScore,
      victimScore,
      bullyRadar: formatRadarData(outBully),
      victimRadar: formatRadarData(inBully),
      bullyPosts: formatPostList(outBully), // Added for the drill-down list
      victimPosts: formatPostList(inBully)  // Added for the drill-down list
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}