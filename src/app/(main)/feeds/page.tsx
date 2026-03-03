'use client'
import React, { useState } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import CommentDrawer from "@/components/ui/(SocialApp)/CommentDrawer";

import { 
  Heart, MoreHorizontal, MessageCircle, Send, Bookmark, Image, Smile, SendHorizonal
} from 'lucide-react';

export default function DashboardPage() {
  const pfp = "https://wallpaperaccess.com/full/1128330.jpg";
  const [postText, setPostText] = useState('');

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState('');

  const handleOpenComments = (author: string) => {
    setSelectedAuthor(author);
    setIsCommentsOpen(true);
  };

  return (
    // Changed bg-black to #050505 for better gradient blending
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#B620C4]/50 relative overflow-x-hidden">

      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Top Left Orb */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.1] blur-[120px] rounded-full" />
        {/* Bottom Right Orb */}
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.1] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar/>

        {/* --- MAIN LAYOUT --- */}
        <div className="max-w-[1200px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: USER PROFILE */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-white/5 p-6 text-center">
              <div className="relative inline-block mb-4">
                <img 
                  src={pfp} 
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#B620C4] p-1" 
                  alt="Profile" 
                />
              </div>
              <h3 className="font-bold text-lg leading-tight">Pheobe James</h3>
              <p className="text-gray-500 text-sm mb-4">@pheobe</p>
              
              <div className="flex justify-around px-2 mb-6 border-t border-white/5 py-4">
                <div className="text-center">
                  <p className="font-bold text-white">124</p>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Friends</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-white">12</p>
                  <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Posts</p>
                </div>
              </div>

              <p className="text-gray-400 text-sm mb-6 px-2 italic font-medium">
                "My name is Pheobe i am a very fun person"
              </p>

              <button className="w-full py-2.5 bg-[#B620C4] hover:bg-[#8e1a99] text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-[#B620C4]/20">
                Profile
              </button>
            </div>
          </aside>

          {/* MIDDLE COLUMN: FEED */}
          <main className="w-full max-w-[600px] space-y-6">
            
            {/* CREATE POST BOX */}
            <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-white/5 p-4">
              <div className="flex gap-4">
                <img src={pfp} className="w-10 h-10 rounded-full object-cover" alt="" />
                <div className="flex-1 bg-black/40 border border-white/5 rounded-xl px-4 py-2 flex items-center">
                  <input 
                    type="text" 
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="What's on your mind?" 
                    className="bg-transparent border-none outline-none focus:ring-0 w-full text-sm placeholder:text-gray-600 px-2 py-1"
                  />
                </div>
              </div>
              <div className="flex justify-between mt-4 pt-3 border-t border-white/5">
                <div className="flex gap-4">
                  <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors">
                    <Image size={16} className="text-[#B620C4]" /> Photo
                  </button>
                  <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors">
                    <Smile size={16} className="text-yellow-500" /> Emoji
                  </button>
                </div>
                <button className="bg-[#B620C4] p-2 rounded-lg hover:scale-105 transition-transform shadow-lg shadow-[#B620C4]/20">
                  <SendHorizonal size={16} />
                </button>
              </div>
            </div>

            <PostCard 
              author="Pheobe James"
              onOpenComments={() => handleOpenComments("Pheobe James")} 
              image="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80"
              likes={1}
              comments={0}
            />
            <PostCard 
              author="Jane Doe" 
              timestamp="25 days ago"
              caption="Spent the afternoon in Monaco and i must say their coffee are really good."
              image="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80"
              likes={42}
              comments={12}
              onOpenComments={() => handleOpenComments("Jane Doe")}
            />
          </main>

          {/* RIGHT COLUMN: STICKY SIDEBAR */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-white/5 p-5">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Friend Request</h4>
                    <button className="text-[10px] font-bold text-[#B620C4] hover:underline">See All</button>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center overflow-hidden shrink-0 border border-white/5">
                      <img src="https://i.pravatar.cc/150?u=egbon" className="w-full h-full object-cover" alt="Egbon" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs truncate text-white">Egbon Emmanuel</h4>
                      <p className="text-gray-500 text-[10px] truncate">@egbontech</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button className="p-1.5 bg-[#B620C4]/10 hover:bg-[#B620C4] text-[#B620C4] hover:text-white rounded-lg transition-all border border-[#B620C4]/20">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </button>
                      <button className="p-1.5 bg-gray-800/50 hover:bg-red-500/20 text-gray-400 hover:text-red-500 rounded-lg transition-all border border-white/5">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                </div>
              </div>

              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-white/5 p-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Suggestions</h4>
                <div className="space-y-4">
                    <SuggestionItem name="John Doe" handle="@john" />
                    <SuggestionItem name="Bernard Yeap" handle="@BERNARD_YPC" />
                </div>
              </div>
            </div>
          </aside>
        </div>

        <CommentDrawer 
          isOpen={isCommentsOpen} 
          onClose={() => setIsCommentsOpen(false)} 
          postAuthor={selectedAuthor} 
        />
      </div>
    </div>
  );
}

// --- REUSABLE COMPONENTS ---
function PostCard({ author, timestamp, caption, image, likes, comments, onOpenComments }: any) {
  return (
    <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden shadow-xl">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#B620C4]/20 border border-[#B620C4]/30 overflow-hidden">
            <img src={`https://i.pravatar.cc/150?u=${author}`} alt="" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">{author}</p>
            {timestamp && <p className="text-[10px] text-[#B620C4] font-bold uppercase tracking-tight">{timestamp}</p>}
          </div>
        </div>
        <MoreHorizontal className="text-gray-500 hover:text-white cursor-pointer" size={20} />
      </div>

      {caption && <p className="px-4 pb-4 text-sm text-gray-300 leading-relaxed font-medium">{caption}</p>}

      <div className="relative border-y border-white/5">
        <img src={image} className="w-full h-auto max-h-[600px] object-cover" alt="Post content" />
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-5">
            <Heart size={22} className="hover:text-red-500 text-gray-400 cursor-pointer transition-colors" />
            <MessageCircle size={22} className="hover:text-[#B620C4] text-gray-400 cursor-pointer transition-colors" onClick={onOpenComments} />
            <Send size={22} className="hover:text-white text-gray-400 cursor-pointer transition-colors" />
          </div>
          <Bookmark size={22} className="hover:text-white text-gray-400 cursor-pointer transition-colors" />
        </div>
        <p className="text-sm font-bold mb-1">{likes} likes</p>
        <p className="text-xs text-gray-500 cursor-pointer hover:underline hover:text-[#B620C4]" onClick={onOpenComments}>
          View all {comments} comments
        </p>
      </div>
    </div>
  );
}

function SuggestionItem({ name, handle }: any) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-800 border border-white/5 overflow-hidden">
           <img src={`https://i.pravatar.cc/150?u=${name}`} alt="" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-white truncate">{name}</p>
          <p className="text-[10px] text-gray-500 truncate uppercase tracking-tighter">{handle}</p>
        </div>
      </div>
      <button className="text-[10px] font-bold text-[#B620C4] hover:text-white transition-colors uppercase">
        Add
      </button>
    </div>
  );
}