// src/app/(main)/post/[id]/page.tsx
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { formatDistanceToNowStrict } from 'date-fns';
import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import Dropdown from "@/components/ui/(SocialApp)/Dropdown";

export default async function PostDetailPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>, 
  searchParams: Promise<{ type?: string, rank?: string }> 
}) {
  const { id } = await params; 
  const sParams = await searchParams;
  const type = sParams.type;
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

  // 2. Fetch Post Data
  const { data: post, error: postError } = await supabase
    .from('posts')
    .select('*, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id) 
    .single();

  // 3. Fetch Comments
  const { data: commentData } = await supabase
    .from('comments')
    .select('comment_id, content, created_at, toxicity_score, toxicity_category, author_id, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });

  const comments = commentData as any[] || [];
  const totalCount = comments.length;
  const flaggedCount = comments.filter(c => Number(c.toxicity_score) >= 0.31).length;

  if (postError || !post) {
    return notFound();
  }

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
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden">
      <Navbar />

       {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      <div className="flex-1 flex items-center justify-center p-4 pt-23 pb-10 z-10">
        <div className="flex bg-[#121212] rounded-3xl overflow-hidden border border-white/10 w-full max-w-5xl h-full max-h-[590px] shadow-2xl">

          {/* LEFT side: The Image */} 
          <div className="w-full md:w-[50%] bg-[#120f0f] flex items-center justify-center border-r border-white/5 relative overflow-hidden">
            <div className="absolute top-4 left-4 z-20">
              <Link 
                href="/analytics" 
                className="inline-flex items-center gap-2 px-3 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-200 hover:text-white hover:bg-purple-600/40 hover:border-purple-500/50 transition-all group shadow-xl"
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
            <div className="p-4 border-b border-white/5 bg-[#0d0d0d]">
              <div className="flex items-start gap-3">
                {/* Shrink Avatar from w-9 to w-7 for vertical space */}
                <div className="w-9 h-9 rounded-full bg-purple-600 overflow-hidden border border-white/10 shrink-0 flex items-center justify-center mt-0.5">
                  {post.profiles?.avatar_url ? (
                    <img src={post.profiles.avatar_url} className="w-full h-full object-cover" alt="avatar" />
                  ) : (
                    <span className="font-bold text-[10px] text-white">
                      {post.profiles?.account_tag?.substring(0, 2).toUpperCase() || 'PN'}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-purple-400 truncate">
                      @{post.profiles?.account_tag || 'anonymous'}
                    </p>
                    <span className="text-[10px] text-zinc-500">•</span>
                    <span className="text-[10px] text-zinc-500 font-bold tracking-widest">
                      {formatTimeShort(post.created_at)}
                    </span>
                  </div>

                  <p className="text-[8px] text-gray-400 uppercase font-bold tracking-[0.1em] mt-1">Post Author</p>
                  
                  {/* CAPTION MOVED UP: Reduced margin-top and removed bulky left border/padding */}
                  {post.caption && (
                    <p className="text-[12px] text-gray-300 mt-2 leading-snug  line-clamp-2">
                      {post.caption}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Comments Area - CHANGED bg-black/20 to bg-[#0a0a0a] for solid background */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-[#0a0a0a] !text-left flex flex-col !items-start">

              {/* Header Container */}
             <div className="flex items-center w-full mb-4 gap-x-3">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-100">
                  {type === 'victim' ? 'Victim Tendency Analysis' : 'Bully Tendency Analysis'}
                </h2>

                {/* text-[#df2def] */}
                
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
                          <p className="text-[12px] text-gray-300 mt-1 leading-relaxed !text-left">
                            {comment.content}
                          </p>
                        </div>
                      </div>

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

            <div className="p-3 border-t border-white/5 bg-[#0d0d0d]">
                <button className="w-full py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-[8.5px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all flex items-center justify-center gap-2">
                  <Lock size={10} />
                  Disable Comment Section
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}