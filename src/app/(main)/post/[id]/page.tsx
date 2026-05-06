// src/app/(main)/post/[id]/page.tsx
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { formatDistanceToNowStrict } from 'date-fns';
import { ArrowLeft, MoreVertical, ShieldCheck, EyeOff, Lock } from 'lucide-react';
import Link from 'next/link';
import Dropdown from "@/components/ui/(SocialApp)/Dropdown";

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Await params for Next.js 15 compatibility
  const { id } = await params; 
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

  // 1. Fetch Post Data with Profile info for the avatar
  const { data: post, error: postError } = await supabase
    .from('posts')
    .select('*, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id) 
    .single();

  // 2. Fetch Comments
  const { data: commentData, error: commentError } = await supabase
    .from('comments')
    .select('comment_id, content, created_at, toxicity_score, toxicity_category, author_id, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });

  const comments = commentData as any[] || [];

  // --- CALCULATION LOGIC ---
  const totalCount = comments.length;
  const flaggedCount = comments.filter(c => Number(c.toxicity_score) >= 0.31).length;

  if (postError || !post) {
    return notFound();
  }

  if (postError || !post) {
    return notFound();
  }

  // HELPER FUNCTION FOR THE SHORT DATE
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

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 pt-23 pb-10 overflow-hidden">
        <div className="flex bg-[#121212] rounded-3xl overflow-hidden border border-white/10 w-full max-w-7xl h-full max-h-[570px] shadow-2xl">

          {/* LEFT side: The Image */}
          <div className="w-full md:w-[50%] bg-black flex items-center justify-center border-r border-white/5 relative overflow-hidden">
            <div className="absolute top-4 left-4 z-20">
              <Link 
                href="/analytics" 
                className="inline-flex items-center gap-1 px-3 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-200 hover:text-white hover:bg-purple-600/40 hover:border-purple-500/50 transition-all group shadow-xl"
              >
                <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                Back To Analytics
              </Link>
            </div>
            <img 
              src={post.image_url} 
              alt={post.caption || "Post content"} 
              className="max-h-full w-full object-contain" 
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 pointer-events-none" />
          </div>

          {/* RIGHT side: The Discussion */}
          <div className="w-full md:w-[50%] flex flex-col bg-[#0a0a0a]">
            
            {/* Post Header */}
            <div className="p-6 border-b border-white/5 bg-[#0d0d0d]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-600 overflow-hidden border border-white/10 shrink-0 flex items-center justify-center">
                  {post.profiles?.avatar_url ? (
                    <img src={post.profiles.avatar_url} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-xs text-white">
                      {post.profiles?.account_tag?.substring(0, 2).toUpperCase() || 'PN'}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-purple-400">@{post.profiles?.account_tag || 'anonymous'}</p>
                    <span className="text-[10px] text-zinc-500">•</span>
                    <span className="text-[10px] text-zinc-500 font-bold  tracking-widest">
                      {formatTimeShort(post.created_at)}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-gray-500 uppercase font-bold tracking-widest mt-1">Post Author</p>
                </div>
              </div>
              {post.caption && (
                <p className="text-xs text-gray-300 mt-4 leading-relaxed line-clamp-2 italic border-l border-white/10 pl-3">
                  {post.caption}
                </p>
              )}
            </div>

            {/* Comments Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-black/20 !text-left flex flex-col !items-start">

              {/* Header Container */}
              <div className="flex items-center w-full mb-4 gap-x-3">
                <h2 className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]">
                  Behavioral Analysis
                </h2>
                
                {/* STATS BADGE */}
                <div className="px-2 h-6 flex items-center bg-white/[0.03] border border-white/5 rounded-lg shrink-0 ">
                  <span className="text-[9px] font-black uppercase text-zinc-500">
                    <span className="text-red-500">{flaggedCount} Flagged</span> / {totalCount} Total
                  </span>
                </div>
              </div>

              {/* Comments mapping */}
              <div className="w-full space-y-4 !text-left">
                {comments.length > 0 ? (
                  comments.map((comment: any) => (
                    <div key={comment.comment_id} className="group relative bg-white/[0.02] p-4 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all w-full !text-left">
                      <div className="flex gap-3 !items-start">
                        <div className="w-8 h-8 rounded-full bg-zinc-900 shrink-0 border border-white/5 overflow-hidden flex items-center justify-center">
                          {comment.profiles?.avatar_url ? (
                              <img src={comment.profiles.avatar_url} className="w-full h-full object-cover" />
                          ) : (
                              <span className="text-[12px] font-bold text-gray-600">
                                  {comment.profiles?.account_tag?.substring(0,2).toUpperCase() || '??'}
                              </span>
                          )}
                        </div>
                        <div className="flex-1 !text-left">
                          <div className="flex justify-between items-start w-full">
                            <div className="flex items-center gap-2">
                              <p className="text-[13px] font-black text-purple-400/80">@{comment.profiles?.account_tag || 'user'}</p>
                              <span className="text-[11px] text-zinc-600">•</span>
                              <span className="text-[11px] text-zinc-500 font-bold">
                                  {formatTimeShort(comment.created_at)}
                              </span>
                            </div>
                            <Dropdown/>
                          </div>  
                          <p className="text-[13px] text-gray-300 mt-1 leading-relaxed !text-left">
                            {comment.content}
                          </p>
                        </div>
                      </div>

                      {/* BERT Analysis Tag */}
                      {Number(comment.toxicity_score) >= 0.31 && (
                        <div className="mt-3 flex items-center gap-2 !justify-start">
                          <span className="text-[9px] font-black uppercase px-2 py-1 bg-red-500/10 text-red-500 rounded-md border border-red-500/20">
                              Flagged: {comment.toxicity_category}
                          </span>
                          <span className="text-[9.5px] text-gray-600 font-bold">
                              Toxicity Score: {Number(comment.toxicity_score).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="w-full py-20 text-center italic text-gray-700 text-xs">
                    No interactions detected.
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-[#0d0d0d]">
                <button className="w-full py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all flex items-center justify-center gap-2">
                  <Lock size={12} />
                  Disable Comment Section
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}