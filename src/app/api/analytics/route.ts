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

    // 1. Fetch Data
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

    // 2. Trend Logic (Updated to 0.31 Threshold)
    const lineChartData = [];

    if (period === '1M') {
      const daysInMonth = endDate.getDate(); 
      for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth(), i);
        const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

        // TOXIC: Everything >= 0.31
        const toxic = commentsData?.filter(c => new Date(c.created_at).toDateString() === d.toDateString() && Number(c.toxicity_score) >= 0.31).length || 0;
        // SAFE: Everything <= 0.30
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

    // 3. Categories & Metrics (FIXED Logic)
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

        // FIXED: If it's the Neutral bar, count EVERYTHING <= 0.30
        if (cat.dbKey === "NEUTRAL") {
          return score <= 0.30; 
        }

        // For all other bars, count if the category matches AND score is >= 0.31
        return categoryFromDB === cat.dbKey && score >= 0.31;
      }).length || 0
    }));

    // Source of Truth for KPIs (Matches Line Chart exactly)
    const totalSafe = commentsData?.filter(c => Number(c.toxicity_score) <= 0.30).length || 0;
    const totalToxic = commentsData?.filter(c => Number(c.toxicity_score) >= 0.31).length || 0;
        
    // Constructive remains the "Middle" range for your progress bars if you still want to show it
    const totalConstructive = commentsData?.filter(c => Number(c.toxicity_score) > 0.30 && Number(c.toxicity_score) < 0.61).length || 0;

    return NextResponse.json({
      posts: postCount || 0,
      comments: commentsData?.length || 0,
      safePercent: commentsData?.length ? Math.round((totalSafe / commentsData.length) * 100) : 100,
      safeCount: totalSafe,
      toxicCount: totalToxic,
      supportive: totalSafe,
      constructive: totalConstructive,
      lineChartData,
      barChartData
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}