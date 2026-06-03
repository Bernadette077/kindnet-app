import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { formatDistanceToNowStrict } from 'date-fns';
import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import Dropdown from "@/components/ui/(SocialApp)/Dropdown";
import CategoryDropdown from "@/components/ui/(SocialApp)/CategoryDropdown";
export default async function PostDetailPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>, 
  searchParams: Promise<{ type?: string, rank?: string }> 
}) {
  const { id } = await params; 
  const sParams = await searchParams;
  const type = sParams.type || 'victim'; 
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

  // 1. IDENTIFY USER AND FETCH DATA
  const { data: { user } } = await supabase.auth.getUser();
  const currentUserId = user?.id || "anonymous";

  const { data: post, error: postError } = await supabase
    .from('posts')
    .select('*, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id) 
    .single();

  const { data: commentData } = await supabase
    .from('comments')
    .select('comment_id, content, created_at, toxicity_score, toxicity_category, original_ai_score, original_toxicity_category, author_id, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });

  if (postError || !post) return notFound();
  const comments = commentData || [];

  // 2. HELPER: TIME FORMATTING
  const formatTimeShort = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const distance = formatDistanceToNowStrict(date, { addSuffix: false });
      return distance
        .replace(' hours', 'h').replace(' hour', 'h')
        .replace(' minutes', 'm').replace(' minute', 'm')
        .replace(' seconds', 's').replace(' second', 's')
        .replace(' days', 'd').replace(' day', 'd')
        .replace(' weeks', 'wk').replace(' week', 'wk')
        .replace(' months', 'mo').replace(' month', 'mo')
        .replace(' years', 'y').replace(' year', 'y');
    } catch (e) { return ""; }
  };

  // 3. CALCULATE USER-SPECIFIC STATS
  const userStats = comments.reduce((acc: any, c: any) => {
    const authorId = c.author_id;
    if (!acc[authorId]) {
      acc[authorId] = { 
        tag: c.profiles?.account_tag || 'user', 
        avatar: c.profiles?.avatar_url, 
        total: 0, 
        flagged: 0 
      };
    }
    acc[authorId].total++;
    if (Number(c.toxicity_score) >= 0.31) acc[authorId].flagged++;
    return acc;
  }, {});

  const myStats = userStats[currentUserId] || { flagged: 0, total: 0 };
  const totalFlaggedCount = comments.filter(c => Number(c.toxicity_score) >= 0.31).length;

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden">
      <Navbar />

      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.4] blur-[120px] rounded-full" />
      </div>

      <div className="flex-1 flex items-center justify-center p-4 pt-22 pb-10 z-10">
        <div className="flex bg-[#121212] rounded-3xl overflow-hidden border border-white/10 w-full max-w-5xl h-full max-h-[580px] shadow-2xl">

          {/* LEFT side: Post Image */} 
          <div className="hidden md:flex w-[50%] bg-[#0d0d0d] items-center justify-center border-r border-white/5 relative overflow-hidden">
            <div className="absolute top-4 left-4 z-20">
              <Link href="/analytics" className="inline-flex items-center gap-2 px-3 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-200 hover:text-white transition-all shadow-xl">
                <ArrowLeft size={12} /> Back To Analytics
              </Link>
            </div>
            <img src={post.image_url} alt="post" className="max-h-full w-full object-contain" />
          </div>

          {/* RIGHT side: Discussion */}
          <div className="w-full md:w-[50%] flex flex-col bg-[#0a0a0a]">
            
            <div className="p-4 border-b border-white/5 bg-[#0d0d0d]">
              <div className="flex items-start gap-3">
                <img src={post.profiles?.avatar_url} className="w-9 h-9 rounded-full border border-white/10 shrink-0" alt="avatar" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-purple-400 truncate">@{post.profiles?.account_tag}</p>
                    <span className="text-[10px] text-zinc-500">• {formatTimeShort(post.created_at)}</span>
                  </div>
                  <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest mt-1">Post Author</p>
                  {post.caption && <p className="text-[12px] text-gray-300 mt-2 leading-snug line-clamp-2">{post.caption}</p>}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-[#0a0a0a]">
              
              {/* --- DYNAMIC HEADER --- */}
              <div className="flex flex-col w-full mb-6 gap-y-3">
                <div className="flex items-center justify-between">
                   <h2 className={`text-[10px] font-black uppercase tracking-[0.2em] ${type === 'victim' ? 'text-white' : 'text-purple-400'}`}>
                    {type === 'victim' ? 'Victim Tendency Analysis' : 'Bully Tendency Analysis'}
                  </h2>
                  <div className="px-2 h-6 flex items-center bg-white/[0.03] border border-white/5 rounded-lg shrink-0 ">
                    <span className="text-[9px] font-black uppercase text-zinc-500">
                      {type === 'victim' 
                        ? <><span className="text-red-500">{totalFlaggedCount} Flagged</span> / {comments.length} Total</>
                        : <><span className="text-purple-400">{myStats.flagged} Your Flagged</span> / {myStats.total} Written</>
                      }
                    </span>
                  </div>
                </div>

                {/* USER BREAKDOWN PILLS: RESTORED AND UPDATED */}
                {type === 'victim' && (
                  <div className="flex items-center flex-wrap gap-2 pt-2 border-t border-white/5">
                    <span className="text-[8px] font-black uppercase text-zinc-500 mr-1">Bullies Found:</span>
                    {Object.values(userStats).filter((u: any) => u.flagged > 0).map((u: any, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-red-500/5 border border-red-500/10 rounded-full">
                        <img src={u.avatar} className="w-4 h-4 rounded-full" alt="" />
                        <span className="text-[8px] font-bold text-gray-400">@{u.tag}</span>
                        <span className="text-[8px] font-black text-red-500">{u.flagged}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* COMMENTS LIST */}
              <div className="w-full space-y-4">
                {comments.map((comment: any) => {
                  const isToxic = Number(comment.toxicity_score) >= 0.31;
                  const isMyComment = comment.author_id === currentUserId;
                  const shouldShowScore = type === 'victim' || isMyComment;

                // DYNAMIC HIGHLIGHT LOGIC
                const getHighlightClass = (comment: any) => {
                  // Check if it is explicitly marked as neutral by the human
                  const isHumanNeutral = comment.toxicity_category === 'NEUTRAL';
                  
                  // A comment is only visually toxic if it's high score AND not marked neutral
                  const isVisuallyToxic = Number(comment.toxicity_score) >= 0.31 && !isHumanNeutral;
                  
                  if (!isVisuallyToxic) return 'bg-white/[0.02] border-white/5';
                  
                  if (type === 'bully' && isMyComment) {
                    return 'bg-purple-500/[0.05] border-purple-500/30';
                  }
                  
                  if (type === 'victim') {
                    return 'bg-red-600/[0.05] border-red-500/30 shadow-[0_0_5px_rgba(239,68,68,0.1)]';
                  }
                  
                  return 'bg-white/[0.02] border-white/5';
                };
                  // bg-red-500/[0.05] bg-white/[0.02]

                  return (
                    <div 
                      key={comment.comment_id} 
                      className={`group p-4 rounded-2xl border transition-all duration-300 w-full ${getHighlightClass(comment)}`}
                    >
                      <div className="flex gap-3 items-start">
                        <img src={comment.profiles?.avatar_url} className="w-8 h-8 rounded-full bg-zinc-900 shrink-0 border border-white/5" />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                                <p className={`text-[13px] font-black ${isToxic && isMyComment ? 'text-purple-400' : 'text-purple-400/80'}`}>
                                  @{comment.profiles?.account_tag}
                                </p>
                                <span className="text-[10px] text-zinc-600">• {formatTimeShort(comment.created_at)}</span>
                            </div>
                            {/* <Dropdown /> */}
                          </div>  
                          <p className="text-[12px] text-gray-300 mt-1 leading-relaxed">
                            {comment.content}
                          </p>
                        </div>
                      </div>

                      {/* DYNAMIC SCORE BADGE */}
                      {/* We removed {isToxic && shouldShowScore && ...} so the badge is always visible for the user to edit */}
                      {shouldShowScore && (
                        <div className="mt-3 flex items-center gap-2 justify-start">
                          {isMyComment ? (
                            <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md border ${
                              comment.toxicity_category === 'NEUTRAL'
                                ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
                                : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                            }`}>
                              Flagged: {comment.toxicity_category}
                            </span>
                          ) : (
                            <CategoryDropdown 
                              commentId={comment.comment_id} 
                              currentCategory={comment.toxicity_category} 
                            />
                          )}
                          
                          <span className="text-[9.5px] text-gray-600 font-bold">
                            Score: {Number(comment.toxicity_score).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 border-t border-white/5 bg-[#0d0d0d]">
                <button className="w-full py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-[8.5px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all flex items-center justify-center gap-2">
                  <Lock size={10} /> Disable Comment Section
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}