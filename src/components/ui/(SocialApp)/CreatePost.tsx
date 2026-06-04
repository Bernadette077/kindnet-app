'use client'
import React, { useRef } from 'react';
import { X, ImageIcon, Smile, Send, Loader2, Sparkles } from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postText: string;
  setPostText: (text: string) => void;
  previewUrl: string | null;
  setPreviewUrl: (url: string | null) => void;
  setSelectedImage: (file: File | null) => void;
  handlePostSubmit: () => void;
  isSubmitting: boolean;
  pfp: string;
  firstName: string; 
  lastName: string;
  addEmoji: (emoji: string) => void;
  showEmojiPicker: boolean;
  setShowEmojiPicker: (show: boolean) => void;
}

export default function CreatePostModal({
  isOpen, onClose, postText, setPostText, previewUrl, 
  setPreviewUrl, setSelectedImage, handlePostSubmit, isSubmitting, pfp, firstName, lastName, addEmoji, showEmojiPicker, setShowEmojiPicker
}: CreatePostModalProps) {
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const allEmojis = [
    "❤️", "✨", "🙌", "🔥", "🌊", "☀️", "😊", "😂", "👍", "👀", 
    "🚀", "💡", "🎉", "🌈", "🍀", "🍕", "☕", "🎮", "🎵", "📸",
    "💪", "🦁", "🌸", "🌙", "⭐", "✅", "📍", "👋", "🙏"
  ];

  if (!isOpen) return null;

  const clearPreview = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; 
    }
    setPreviewUrl(null);
    setSelectedImage(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const startTimer = () => {
  if (timeoutRef.current) clearTimeout(timeoutRef.current);
  timeoutRef.current = setTimeout(() => {
    setShowEmojiPicker(false);
  }, 3000);
};

const clearTimer = () => {
  if (timeoutRef.current) clearTimeout(timeoutRef.current);
};

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

    {/* 1. PASTE THE STYLE BLOCK HERE */}
    <style jsx global>{`
      .hide-scrollbar::-webkit-scrollbar { display: none; }
      .hide-scrollbar { 
        -ms-overflow-style: none; 
        scrollbar-width: none; 
      }
    `}</style>

      <div className="absolute inset-0 bg-black/25 " onClick={onClose} />
      
      <div className="relative bg-[#0d0d0d] border border-gray-600 w-full max-w-[540px] h-fit rounded-3xl shadow-[0_0_50px_-12px_rgba(168,85,247,0.15)] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
        
        {/* HEADER */}
        <div className="relative flex items-center justify-center p-5 border-b border-white/[0.08] shrink-0">
          <span className="text-white/90 text-sm font-bold tracking-widest uppercase">
            Create Post
          </span>
          <button 
            onClick={onClose} 
            className="absolute right-4 p-2 hover:bg-white/10 rounded-full transition-all text-white/40 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* CONTENT AREA */}
        <div className="p-6 bg-[#1a1a1a]">
          <div className="flex items-center gap-3 ml-1 mb-6">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-purple-500/50"><img src={pfp || "https://wallpaperaccess.com/full/1128330.jpg"} className="w-full h-full object-cover" /></div>
            <div>
              <p className="font-bold text-sm text-white">{firstName} {lastName}</p>
              <span className="text-[10px] text-purple-400 font-bold uppercase bg-purple-500/10 px-1.5 py-0.5 rounded">Author</span>
            </div>
          </div>

          <textarea 
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="What's on your mind? (Kindness counts! ✨)"
            className="w-full bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-4 text-gray-100 placeholder:text-gray-400 resize-none h-[90px] outline-none focus:border-purple-500/50"
          />

          {previewUrl && (
            <div className="relative mt-4 rounded-2xl overflow-hidden border border-white/10">
              <img src={previewUrl} className="w-full max-h-[240px] object-contain bg-black" />
              {/* UPDATED: Calling the clearPreview helper here */}
              <button onClick={clearPreview} className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 rounded-xl">
                <X size={12} />
              </button>
            </div>
          )}
          
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
          />
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-white/[0.08] bg-[#0d0d0d] relative">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-3 rounded-xl border border-white/[0.06] transition-all ${showEmojiPicker ? 'bg-purple-500/10 text-purple-400' : 'bg-white/[0.03] text-zinc-500 hover:text-white'}`}
            >
              <Smile size={20} />
            </button>

            {/* FLOATING EMOJI PICKER */}
            {showEmojiPicker && (
              <div 
                className="absolute bottom-16 mb-1 left-4 right-4 z-50 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-5 duration-200"
                onMouseEnter={clearTimer}
                onMouseLeave={startTimer}
              >
                <div className="p-1 max-h-[50px] overflow-y-auto hide-scrollbar">
                  <div className="grid grid-cols-10 gap-2">
                    {allEmojis.map(emoji => (
                      <button 
                        key={emoji} 
                        onClick={() => {
                            addEmoji(emoji);
                            setShowEmojiPicker(false);
                        }} 
                        className="text-xl hover:scale-90 hover:bg-white/10 rounded-lg p-1.5 transition-all flex items-center justify-center"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* IMAGE BUTTON */}
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="flex flex-1 items-center justify-center gap-2 py-3 border border-white/[0.06] rounded-xl bg-white/[0.03] hover:bg-white/[0.08]"
            >
              <ImageIcon size={18} className={previewUrl ? "text-white" : "text-purple-500"} />
              <span className="text-xs font-bold text-zinc-400">
                {previewUrl ? 'Change Photo' : 'Photo'}
              </span>
            </button>

            <button 
              onClick={handlePostSubmit} 
              disabled={isSubmitting || (!postText.trim() && !previewUrl)} 
              className="py-3 px-8 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-black text-white tracking-widest disabled:opacity-30"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}