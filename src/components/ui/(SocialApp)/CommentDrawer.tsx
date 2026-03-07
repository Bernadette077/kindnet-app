'use client'
import React, { useState, useEffect, useRef } from 'react';
import ToxicityScore from './ToxicityScore';
import { X, Heart, MessageCircle, Smile, Loader2 } from 'lucide-react';
import { createClient } from '../../../../utils/supabase/client';

interface Comment {
  comment_id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  parent_id: string | null;
  profiles: {
    account_tag: string; // Updated to match your profiles table schema
    first_name?: string;
    last_name?: string;
  };
}

interface CommentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  post_id: string;
  postAuthor: string;
  postImage?: string;
  postCaption?: string;
  postDate?: string;
}



export default function CommentDrawer({ 
  isOpen, onClose, post_id, postAuthor, 
  postImage: initialImage, 
  postCaption: initialCaption, 
  postDate 
}: CommentDrawerProps) {
  const supabase = createClient();
  console.log("Current Drawer Post ID:", post_id);
  
  const [commentText, setCommentText] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostLoading, setIsPostLoading] = useState(true);
  
  const [postData, setPostData] = useState({ 
    image: initialImage || '', 
    caption: initialCaption || '' 
  });

  const [replyingTo, setReplyingTo] = useState<{id: string, user: string} | null>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [auditData, setAuditData] = useState({ score: 0, category: "None" as any, text: "" });
  
  const inputRef = useRef<HTMLInputElement>(null);

  // 1. FETCH POST DETAILS (The Left Panel)
  const fetchPostDetails = async () => {
    setIsPostLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('image_url, caption') 
        .eq('post_id', post_id)
        .single();
      
      if (error) throw error;
      if (data) {
        setPostData({ 
          image: data.image_url, 
          caption: data.caption 
        });
      }
    } catch (err) {
      console.error("Error fetching post details:", err);
    } finally {
      setIsPostLoading(false);
    }
  };

  // 2. FETCH COMMENTS (The Linkage Fix)
  const fetchComments = async () => {
    setIsLoading(true);
    try {
      // We use profiles:author_id to explicitly tell Supabase which bridge to cross
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          profiles:author_id (
            account_tag,
            first_name,
            last_name
          )
        `)
        .eq('post_id', post_id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data || []);
    } catch (err) {
      console.error("Error fetching comments:", err.message || err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && post_id) {
      setPostData({ image: initialImage || '', caption: initialCaption || '' });
      fetchPostDetails();
      fetchComments();
    }
  }, [isOpen, post_id]);

  useEffect(() => { setIsMounted(true); }, []);

  // 3. INSERT COMMENT (Your Integrated Debug Version)
  const handlePostComment = async () => {
    if (!commentText.trim()) return;
    
    // FIX: Use the 'post_id' from the component props directly 
    // to ensure it's never null when the drawer is open.
    const activePostId = post_id;

    if (!activePostId) {
      console.error("CRITICAL: No post_id found.");
      alert("System Error: Post ID is missing.");
      return;
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return alert("Please log in to comment.");

    const { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: activePostId, // Use the verified ID
        author_id: user.id,
        content: commentText,
        status: 'active'
      })
      .select();

    if (error) {
      console.error("Database Insert Error:", error.message);
      alert(`Database Error: ${error.message}`);
    } else {
      setCommentText('');
      fetchComments();
    }
  };

  if (!isMounted || !isOpen) return null;

return (
  <>
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-2 pt-20 md:p-4 md:pt-28 md:pb-10">
        {/* <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} /> */}
        <div className="absolute inset-0 bg-black/20" onClick={onClose} />

        {/* MAIN CONTAINER: Changed height for mobile (90vh) vs desktop (75vh) */}
        <div className="relative bg-[#050505] w-full max-w-[1000px] h-[90vh] md:h-[75vh] flex flex-col md:flex-row overflow-hidden border border-white/10 rounded-2xl shadow-2xl">
          
          {/* MOBILE HEADER: Now explicitly visible at the top on small screens */}
          <div className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-black/40">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-bold">
                {postAuthor.substring(0,2).toUpperCase()}
              </div>
              <span className="text-white font-bold text-xs uppercase tracking-widest">{postAuthor}</span>
            </div>
            <X className="text-white/50 w-5 h-5" onClick={onClose} />
          </div>

          {/* LEFT: MEDIA SECTION - Reduced min-height for mobile to save space */}
          <div className="flex-[1] md:flex-[1.2] bg-black flex items-center justify-center border-b md:border-b-0 md:border-r border-white/10 overflow-hidden min-h-[250px] md:min-h-0">
            {isPostLoading ? (
              <Loader2 className="animate-spin text-gray-500" />
            ) : postData.image ? (
              <img src={postData.image} className="max-w-full max-h-full object-contain" alt="Post" />
            ) : (
              <div className="text-gray-700 text-[10px] uppercase">No Media</div>
            )}
          </div>

          {/* RIGHT: INTERACTION SECTION */}
          <div className="flex-[1.5] md:w-[420px] flex flex-col bg-black/20 overflow-hidden">
            
            {/* DESKTOP HEADER: Hidden on mobile */}
            <div className="hidden md:flex p-4 border-b border-white/10 items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 p-[1px]">
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[10px] text-white font-bold">
                    {postAuthor.substring(0,2).toUpperCase()}
                  </div>
                </div>
                <span className="font-bold text-white text-[11px] tracking-widest uppercase">{postAuthor}</span>
              </div>
              <X className="text-white/50 w-5 h-5 cursor-pointer" onClick={onClose} />
            </div>

            {/* Scrollable Comments: flex-1 ensures this fills the remaining height */}
            <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 scrollbar-hide">
               <div className="flex gap-3 mb-4">
                  <div className="text-[12px] md:text-[13px] leading-snug">
                    <span className="font-bold text-white mr-2 uppercase text-[10px]">{postAuthor}</span>
                    <span className="text-gray-300">{postData.caption || "No caption provided."}</span>
                  </div>
                </div>

              {isLoading ? (
                <div className="py-5 flex justify-center"><Loader2 className="animate-spin text-white/20" /></div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.comment_id} className="flex gap-3">
                    <div className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-zinc-900 shrink-0 flex items-center justify-center text-[8px] text-zinc-500 border border-white/5 uppercase">
                      {comment.profiles?.account_tag?.substring(0,2) || '??'}
                    </div>
                    <div className="text-[12px] md:text-[13px]">
                      <p className="text-gray-200">
                        <span className="font-bold mr-2 text-[10px] text-purple-400">@{comment.profiles?.account_tag || 'user'}</span>
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER: Input Bar - Added extra bottom padding for mobile safe areas */}
            <div className="p-4 border-t border-white/5 bg-black/40 pb-8 md:pb-4">
              <div className="flex items-center gap-3 bg-white/[0.04] rounded-xl px-4 py-2 border border-white/10">
                <Smile size={18} className="text-gray-500" />
                <input 
                  type="text" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                  placeholder="Add a comment..." 
                  className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder:text-gray-600" 
                />
                <button 
                  onClick={handlePostComment} 
                  className="text-[10px] font-bold text-purple-500 uppercase"
                >
                  Post
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ToxicityScore 
      isOpen={isAuditOpen} 
      onClose={() => setIsAuditOpen(false)}
      score={auditData.score}
      category={auditData.category}
      userComment={auditData.text}
    />
  </>
);
}