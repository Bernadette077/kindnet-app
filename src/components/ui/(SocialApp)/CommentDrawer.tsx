'use client'
import React, { useState, useEffect, useRef } from 'react';
import ToxicityScore from './ToxicityScore';
import { X, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Smile, Flag, Link, Share2 } from 'lucide-react';

interface Comment {
  id: number;
  user: string;
  text: string;
  time: string;
  avatar: string;
  isLiked: boolean;
  replies?: Comment[]; 
}

interface CommentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  postAuthor: string;
  postImage?: string;
  postCaption?: string;
  postDate?: string;
  postHandle?: string;
}

export default function CommentDrawer({ 
  isOpen, 
  onClose, 
  postAuthor, 
  postImage, 
  postCaption = "Spent the afternoon in Monaco and i must say their coffee are really good. The architecture here is just breathtaking. ✨",
  postDate = "MARCH 1, 2026",
  postHandle = "@PHEOBE"
}: CommentDrawerProps) {
  const [commentText, setCommentText] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [postLiked, setPostLiked] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false); 
  const inputRef = useRef<HTMLInputElement>(null);
  
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [auditData, setAuditData] = useState({ 
    score: 0, 
    category: "None" as "Insult" | "Defamation" | "Sexual" | "Denigration" | "None",
    text: "" 
  });

  const [comments, setComments] = useState<Comment[]>([
    { 
      id: 1, 
      user: "Alex Rivera", 
      text: "This looks absolutely incredible! Love the vibe.", 
      time: "2h", 
      avatar: "https://i.pravatar.cc/150?u=alex", 
      isLiked: false,
      replies: [
        { id: 101, user: "Sarah Chen", text: "I agree! Monaco is just built different.", time: "1h", avatar: "https://i.pravatar.cc/150?u=sarah", isLiked: false }
      ]
    },
    { id: 2, user: "Sarah Chen", text: "Where was this taken? The lighting is perfect. ✨", time: "1h", avatar: "https://i.pravatar.cc/150?u=sarah", isLiked: false },
  ]);

  // Logic to reset the menu state whenever the drawer closes
  const handleDrawerClose = () => {
    setShowMoreMenu(false); 
    onClose();
  };

  // Safety net: If the drawer is closed via a parent component or 'Esc' key, reset the menu
  useEffect(() => {
    if (!isOpen) {
      setShowMoreMenu(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    const isToxic = commentText.toLowerCase().includes('bad') || commentText.toLowerCase().includes('hate');
    setAuditData({ score: isToxic ? 0.88 : 0.05, category: isToxic ? "Insult" : "None", text: commentText });

    const newComment: Comment = {
      id: Date.now(),
      user: "Pheobe James", 
      text: commentText,
      time: "Just now",
      avatar: "https://i.pravatar.cc/150?u=pheobe",
      isLiked: false
    };
    
    setComments([newComment, ...comments]);
    setCommentText(''); 
    setIsAuditOpen(true);
  };

  const toggleCommentLike = (id: number) => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, isLiked: !c.isLiked } : c));
  };

  const handleReply = (user: string) => {
    setCommentText(`@${user.toUpperCase().replace(/\s/g, '')} `);
    inputRef.current?.focus();
  };

  if (!isMounted || !isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-20">
        {/* Backdrop uses the new handleDrawerClose */}
        <div className="absolute inset-0 bg-black/60 transition-opacity" onClick={handleDrawerClose} />

        <div className="relative bg-[#0A0A0A] w-full max-w-[950px] h-full max-h-[750px] flex flex-col md:flex-row overflow-hidden border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
          
          {/* Left Side: Post Image */}
          <div className="flex-1 bg-black flex items-center justify-center overflow-hidden border-r border-white/5">
            <img src={postImage || "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80"} className="w-full h-full object-cover" alt="Post content" />
          </div>

          {/* Right Side: Post Details & Comments */}
          <div className="flex-1 flex flex-col bg-[#0A0A0A]">
            <div className="p-5 border-b border-white/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img src={`https://i.pravatar.cc/150?u=${postAuthor}`} className="w-8 h-8 rounded-full" alt="" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white leading-none uppercase">{postAuthor}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{postHandle}</span>
                      <span className="text-[10px] text-gray-600">•</span>
                      <span className="text-[10px] text-gray-500 font-bold">{postDate}</span>
                    </div>
                  </div>
                </div>

                {/* 3-DOT MENU BUTTON */}
                <div className="relative">
                  <button 
                    onClick={() => setShowMoreMenu(!showMoreMenu)}
                    className="p-1 hover:bg-white/5 rounded-full transition-colors"
                  >
                    <MoreHorizontal size={16} className="text-gray-500 cursor-pointer" />
                  </button>

                  {showMoreMenu && (
                    <div className="absolute right-0 mt-2 w-40 bg-[#121212] border border-white/10 rounded-xl shadow-2xl z-[120] overflow-hidden animate-in fade-in slide-in-from-top-2">
                      <button className="w-full px-4 py-3 text-[10px] font-black text-left text-red-500 hover:bg-red-500/10 flex items-center gap-2 uppercase tracking-widest border-b border-white/5">
                        <Flag size={12} /> Report Bullying
                      </button>
                      <button 
                        onClick={() => setShowMoreMenu(false)}
                        className="w-full px-4 py-3 text-[10px] font-bold text-left text-white hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest border-b border-white/5"
                      >
                        <Link size={12} /> Copy Link
                      </button>
                      <button 
                        onClick={() => setShowMoreMenu(false)}
                        className="w-full px-4 py-3 text-[10px] font-bold text-left text-white hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest"
                      >
                        <Share2 size={12} /> Share to...
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[12.5px] text-gray-300 leading-relaxed">
                  <span className="font-bold text-white mr-2">{postAuthor}</span>
                  {postCaption}
                </p>
              </div>
            </div>

            {/* COMMENTS LIST */}
            <div className="flex-1 overflow-y-auto p-5 space-y-8 scrollbar-hide">
              {comments.map((comment) => (
                <div key={comment.id} className="flex flex-col gap-4">
                  <div className="flex gap-3 group">
                    <img src={comment.avatar} className="w-7 h-7 rounded-full object-cover shrink-0" alt="" />
                    <div className="flex-1">
                      <p className="text-[12px] text-white leading-snug">
                        <span className="font-bold mr-2">{comment.user}</span>
                        {comment.text}
                      </p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-[10px] text-gray-500">{comment.time}</span>
                        <button 
                          onClick={() => handleReply(comment.user)}
                          className="text-[10px] font-bold text-gray-500 hover:text-white uppercase tracking-tighter"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                    <button onClick={() => toggleCommentLike(comment.id)} className="mt-1">
                      <Heart size={12} className={comment.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-700 hover:text-gray-400'} />
                    </button>
                  </div>

                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-10 space-y-6 border-l border-white/10 pl-4">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="flex gap-3">
                          <img src={reply.avatar} className="w-5 h-5 rounded-full object-cover shrink-0" alt="" />
                          <div className="flex-1">
                            <p className="text-[11.5px] text-gray-300 leading-snug">
                              <span className="font-bold text-white mr-2">{reply.user}</span>
                              {reply.text}
                            </p>
                            <div className="flex gap-4 mt-1">
                              <span className="text-[9px] text-gray-600">{reply.time}</span>
                              <button onClick={() => handleReply(reply.user)} className="text-[9px] font-bold text-gray-600 hover:text-white uppercase">Reply</button>
                            </div>
                          </div>
                          <button className="mt-1">
                            <Heart size={10} className="text-gray-800 hover:text-red-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* FOOTER */}
            <div className="mt-auto">
              <div className="p-4 border-t border-white/5">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex gap-4">
                    <Heart size={22} onClick={() => setPostLiked(!postLiked)} className={postLiked ? 'fill-red-500 text-red-500' : 'text-white'} />
                    <MessageCircle size={22} className="text-white" />
                    <Send size={22} className="text-white" />
                  </div>
                  <Bookmark size={22} className="text-white" />
                </div>
                <p className="text-xs font-bold text-white">{postLiked ? '1,235' : '1,234'} likes</p>
              </div>

              <div className="p-4 border-t border-white/5 flex items-center gap-3">
                <Smile size={20} className="text-gray-500" />
                <input 
                  ref={inputRef}
                  type="text" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                  placeholder="Add a comment..." 
                  className="bg-transparent border-none outline-none text-[12.5px] w-full text-white placeholder:text-gray-700" 
                />
                <button onClick={handlePostComment} className="text-[12.5px] font-bold text-[#B620C4]">Post</button>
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