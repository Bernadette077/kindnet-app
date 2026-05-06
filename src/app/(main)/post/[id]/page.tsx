// src/app/(main)/post/[id]/page.tsx
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { formatDistanceToNowStrict } from 'date-fns';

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
    .eq('post_id', id) // Ensure this matches your DB column name (id or post_id)
    .single();

  // 2. Fetch Comments
  const { data: commentData, error: commentError } = await supabase
    .from('comments')
    .select('comment_id, content, created_at, toxicity_score, toxicity_category, author_id, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });

  const comments = commentData as any[] || [];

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
      
      {/* 
         Change: Use h-[calc(100vh-100px)] and overflow-hidden 
         to prevent the whole browser from scrolling.
      */}
      <div className="flex-1 flex items-center justify-center p-4 pt-24 pb-10 overflow-hidden">
        <div className="flex bg-[#121212] rounded-3xl overflow-hidden border border-white/10 w-full max-w-7xl h-full max-h-[800px] shadow-2xl">
          
          {/* LEFT side: The Image (Static) */}
         <div className="w-full md:w-[50%] bg-black flex items-center justify-center border-r border-white/5 relative overflow-hidden">
            <img 
              src={post.image_url} 
              alt={post.caption || "Post content"} 
              className="max-h-full w-full object-contain" 
            />
            {/* Added a subtle overlay to keep focus on the right side */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 pointer-events-none" />
          </div>

          {/* RIGHT side: The Discussion */}
          <div className="w-full md:w-[50%] flex flex-col bg-[#0a0a0a]">
            
            {/* Post Header */}
            <div className="p-6 border-b border-white/5 bg-[#0d0d0d]">
              <div className="flex items-center justify-between mb-4">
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
                    <p className="text-sm font-black text-purple-400">@{post.profiles?.account_tag || 'anonymous'}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Post Author</p>
                  </div>
                </div>
                <span className="text-[10px] text-zinc-600 font-bold uppercase">
                    {formatTimeShort(post.created_at)}
                </span>
              </div>
              {post.caption && (
                <p className="text-xs text-gray-300 leading-relaxed line-clamp-2 italic border-l border-white/10 pl-3">
                  {post.caption}
                </p>
              )}
            </div>

            {/* Comments Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar bg-black/20">
              <h2 className="text-[10px] font-black text-gray-600 uppercase mb-4 tracking-[0.2em]">
                Behavioral Analysis
              </h2>
              
              {comments.length > 0 ? (
                comments.map((comment: any) => (
                  <div key={comment.comment_id} className="group relative bg-white/[0.02] p-4 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-900 shrink-0 border border-white/5 overflow-hidden flex items-center justify-center">
                         {comment.profiles?.avatar_url ? (
                            <img src={comment.profiles.avatar_url} className="w-full h-full object-cover" />
                         ) : (
                            <span className="text-[9px] font-bold text-gray-600">
                                {comment.profiles?.account_tag?.substring(0,2).toUpperCase() || '??'}
                            </span>
                         )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <p className="text-[11px] font-black text-purple-400/80">@{comment.profiles?.account_tag || 'user'}</p>
                            <span className="text-[9px] text-zinc-600 font-bold">
                                {formatTimeShort(comment.created_at)}
                            </span>
                        </div>  
                        <p className="text-[13px] text-gray-300 mt-1 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>

                    {Number(comment.toxicity_score) >= 0.31 && (
                      <div className="mt-3 flex items-center gap-2">
                         <span className="text-[8px] font-black uppercase px-2 py-1 bg-red-500/10 text-red-500 rounded-md border border-red-500/20">
                            Flagged: {comment.toxicity_category}
                         </span>
                         <span className="text-[8px] text-gray-600 font-bold">
                            Score: {Number(comment.toxicity_score).toFixed(2)}
                         </span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-20 text-center italic text-gray-700 text-xs">
                  No interactions detected.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/5 bg-[#0d0d0d]">
                <button className="w-full py-3 bg-white/5 hover:bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5 hover:border-red-500/20 transition-all">
                  Restrict This Discussion
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}