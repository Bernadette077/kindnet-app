// src/app/(main)/post/[id]/page.tsx
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Navbar from "@/components/ui/(SocialApp)/Navbar";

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
  const { data: comments, error: commentError } = await supabase
    .from('comments')
    .select('comment_id, content, toxicity_score, toxicity_category, author_id, profiles!author_id(account_tag, avatar_url)')
    .eq('post_id', id)
    .order('created_at', { ascending: true });

  if (postError || !post) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      
      <div className="max-w-[1200px] mx-auto pt-32 px-4">
        <div className="flex bg-[#121212] rounded-3xl overflow-hidden border border-white/10 min-h-[650px] shadow-2xl">
          
          {/* LEFT side: The Image */}
          <div className="w-full md:w-3/5 bg-black flex items-center justify-center border-r border-white/5 relative">
            <img 
              src={post.image_url} 
              alt={post.caption || "Post content"} 
              className="max-h-[650px] w-full object-contain" 
            />
          </div>

          {/* RIGHT side: The Discussion */}
          <div className="w-full md:w-2/5 flex flex-col p-6 bg-[#0a0a0a]">
            {/* Post Header (Author) */}
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/5">
              <div className="w-10 h-10 rounded-full bg-purple-600 overflow-hidden border border-white/10">
                {post.profiles?.avatar_url ? (
                  <img src={post.profiles.avatar_url} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold">
                    {post.profiles?.account_tag?.substring(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-purple-400">@{post.profiles?.account_tag}</p>
                <p className="text-xs text-gray-500">Post Author</p>
              </div>
            </div>

            <h2 className="text-[10px] font-black text-gray-500 uppercase mb-4 tracking-[0.2em]">
              Behavioral Analysis
            </h2>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.comment_id} className="group relative bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 shrink-0 border border-white/5 overflow-hidden">
                         {comment.profiles?.avatar_url && <img src={comment.profiles.avatar_url} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-purple-400/80">@{comment.profiles?.account_tag}</p>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>

                    {/* TOXICITY INDICATOR TAG */}
                    {Number(comment.toxicity_score) >= 0.31 && (
                      <div className="mt-3 flex items-center gap-2">
                         <span className="text-[9px] font-black uppercase px-2 py-1 bg-red-500/10 text-red-500 rounded-md border border-red-500/20">
                            Flagged: {comment.toxicity_category}
                         </span>
                         <span className="text-[9px] text-gray-600 font-bold">
                            Score: {Number(comment.toxicity_score).toFixed(2)}
                         </span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center italic text-gray-600 text-xs">
                  No comments detected on this post.
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="mt-6 pt-6 border-t border-white/5">
                <button className="w-full py-3 bg-white/5 hover:bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5 hover:border-red-500/20 transition-all">
                  Restrict This Post
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}