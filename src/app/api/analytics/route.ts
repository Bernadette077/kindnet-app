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
      startDate.setDate(now.getDate() - 7); 
    } else if (period === '1M') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === '1Y') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else if (period === 'ALL') {
      // SETTING START DATE TO OCTOBER 1, 2025
      startDate = new Date(2025, 9, 1); // Months are 0-indexed (9 = October)
      endDate = new Date(); // Today
    } else {
      // Default case (Current week)
      startDate.setDate(now.getDate() - 6);
    }

    // 1. Fetch Main Data (Bully & Victim sets)
    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    // A. VICTIM DATA: Others commenting on MY posts
    const { data: victimData } = await supabase
      .from('comments')
      .select(`
        toxicity_score, 
        toxicity_category, 
        post_id, 
        created_at,
        author_id,
        profiles(id, account_tag, avatar_url), 
        posts!inner(author_id, caption, image_url)
      `)
      .eq('posts.author_id', userId)
      .not('author_id', 'eq', userId);

    // B. BULLY DATA: Me commenting on OTHERS' posts
    const { data: bullyData } = await supabase
      .from('comments')
      .select(`
        toxicity_score, 
        toxicity_category, 
        post_id, 
        created_at,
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

    // --- PASTE THE FILTER LOGIC HERE ---
    const filterByPeriod = (data: any[]) => {
      if (period === 'ALL') return data;
      return data.filter(c => {
        const cDate = new Date(c.created_at);
        return cDate >= startDate && cDate <= endDate;
      });
    };

    const vData = filterByPeriod(victimData || []);
    const bData = filterByPeriod(bullyData || []);

    // const vData = victimData || [];
    // const bData = bullyData || [];

    const victimLineData = [];
    const bullyLineData = [];

    // Setup loop bounds based on selected timeframe
    // 1. Calculate months between Oct 2025 and now
    const startMonth = new Date(2025, 9, 1);
    const monthsDiff = (now.getFullYear() - startMonth.getFullYear()) * 12 + (now.getMonth() - startMonth.getMonth()) + 1;
    
    let iterations = 7; 
    if (period === '1M') iterations = 30;
    if (period === '1Y') iterations = 12;
    if (period === 'ALL') iterations = monthsDiff; 

    for (let i = iterations - 1; i >= 0; i--) {
      let d = new Date(now);

      if (period === 'ALL' || period === '1Y') {
        // Step back month-by-month
        d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      } else if (period === '7D') {
        d.setDate(now.getDate() - i - 7);
      } else {
        d.setDate(now.getDate() - i);
      }
      
      const targetYear = d.getFullYear();
      const targetMonth = d.getMonth();
      const targetDateStr = d.toISOString().split('T')[0]; 
      
      // Helper to match dates
      const isMatch = (c: any) => {
        const cDate = new Date(c.created_at);
        if (period === 'ALL' || period === '1Y') {
          return cDate.getFullYear() === targetYear && cDate.getMonth() === targetMonth;
        }
        return cDate.toISOString().split('T')[0] === targetDateStr;
      };

      const bToxic = bData.filter(c => isMatch(c) && Number(c.toxicity_score) >= 0.31).length;
      const bSafe = bData.filter(c => isMatch(c) && Number(c.toxicity_score) <= 0.30).length;
      const vToxic = vData.filter(c => isMatch(c) && Number(c.toxicity_score) >= 0.31).length;
      const vSafe = vData.filter(c => isMatch(c) && Number(c.toxicity_score) <= 0.30).length;

      let options: Intl.DateTimeFormatOptions = { month: 'short' };

      // Replace your inside-loop formatting logic with this:
let formattedLabel = "";

// Match the 'Current' ID exactly as it is defined in your frontend dropdown
if (period === '7D' || period === '1M' || period === 'Current') {
  formattedLabel = `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}`;
} 
else if (period === 'ALL' || period === '1Y') {
  formattedLabel = `${d.toLocaleDateString('en-GB', { month: 'short' })} ${d.getFullYear()}`;
}
else {
  // Catch-all for any other cases
  formattedLabel = `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'short' })}`;
}

      bullyLineData.push({ date: formattedLabel, toxic: bToxic, safe: bSafe });
      victimLineData.push({ date: formattedLabel, toxic: vToxic, safe: vSafe });
    }

    // 3. Centralized Metric Calculations (Using combined data or specific sets)
    // For general safety rating, we use the user's outgoing behavior (Bully stats)
    const totalSafe = bData.filter(c => Number(c.toxicity_score) <= 0.30).length;
    const totalToxic = bData.filter(c => Number(c.toxicity_score) >= 0.31).length;
    const totalConstructive = bData.filter(c => Number(c.toxicity_score) > 0.30 && Number(c.toxicity_score) < 0.61).length;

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

    // 4. Bar Chart Category Logic (DEBUG VERSION)
    const barChartData = categoryDefinition.map(cat => {
      const getCount = (dataset: any[]) => dataset.filter(c => {
        const score = Number(c.toxicity_score || 0);
        const categoryFromDB = (c.toxicity_category || "").toString().trim().toUpperCase();
        
        // Neutral logic: score 0.30 or below
        if (cat.dbKey === "NEUTRAL") return score <= 0.30;
        
        // Toxic logic: match exact category name
        return categoryFromDB === cat.dbKey && score >= 0.31;
      }).length;

      return {
        category: cat.label,
        // Victim page only cares about vData, Bully page only cares about bData
        victimCount: getCount(vData), 
        bullyCount: getCount(bData)
      };
    });

    // CRITICAL: Log the actual data coming from Supabase
    console.log("FINAL BAR DATA:", barChartData);
    if (vData.length > 0) console.log("SAMPLE VICTIM COMMENT:", vData[0])

    // 5. Ratio Logic
    const vToxicList = vData.filter(c => Number(c.toxicity_score) >= 0.31);
    const toxicPostIds = Array.from(new Set(vToxicList.map(c => c.post_id)));
    const totalCommentsOnAffectedPosts = vData.filter(c => toxicPostIds.includes(c.post_id)).length;
    const victimScore = totalCommentsOnAffectedPosts > 0 ? vToxicList.length / totalCommentsOnAffectedPosts : 0;

    const bToxicList = bData.filter(c => Number(c.toxicity_score) >= 0.31);
    const uniquePostsCommentedOn = Array.from(new Set(bData.map(c => c.post_id))).length;
    const bulliedPostIds = Array.from(new Set(bToxicList.map(c => c.post_id)));
    const totalCommentsOnBulliedPosts = bData.filter(c => bulliedPostIds.includes(c.post_id)).length;
    const bullyScore = totalCommentsOnBulliedPosts > 0 ? bToxicList.length / totalCommentsOnBulliedPosts : 0;

    // --- HELPERS ---
    const generateRadarData = (comments: any[]) => {
      const categories = ["Threat", "Insult", "Curse", "Exclusion", "Defamation", "Sexual", "Racist"];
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

    const getTopSources = (comments: any[], limit: number | null = null) => {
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
      const sorted = Object.values(grouped).sort((a: any, b: any) => b.count - a.count);
      return limit ? sorted.slice(0, limit) : sorted;
    };

    const getTopInteractants = (comments: any[], isBullyView: boolean) => {
        const grouped = comments.reduce((acc: any, c: any) => {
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
        return Object.values(grouped)
          .filter((u: any) => u.toxicCount > 0) 
          .sort((a: any, b: any) => b.toxicCount - a.toxicCount)
          .slice(0, 5); 
    };

    // --- FINAL RESPONSE ---
    return NextResponse.json({
      posts: postCount,
      comments: bData.length,
      safePercent: Math.round((totalSafe / (bData.length || 1)) * 100),
      toxicCount: totalToxic,
      safeCount: totalSafe,
      supportive: totalSafe, 
      constructive: totalConstructive,
      victimLineData, // Specific for Incoming
      bullyLineData,  // Specific for Outgoing
      barChartData,
      bullyScore,
      victimScore,
      victimToxicCount: vToxicList.length,
      victimTotalInteractions: vData.length,
      bullyToxicCount: bToxicList.length,
      bullyTotalInteractions: bData.length,
      bullyPostsCount: uniquePostsCommentedOn,
      victimRadar: generateRadarData(vData),
      bullyRadar: generateRadarData(bData),
      victimPosts: getTopSources(vToxicList, 3), 
      bullyPosts: getTopSources(bToxicList, 3),
      victimPostsFull: getTopSources(vToxicList), 
      bullyPostsFull: getTopSources(bToxicList),
      bullyUsers: getTopInteractants(bData, true),
      victimUsers: getTopInteractants(vData, false),
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}