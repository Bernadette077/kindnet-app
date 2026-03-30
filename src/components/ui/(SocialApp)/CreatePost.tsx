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
  setPreviewUrl, setSelectedImage, handlePostSubmit, isSubmitting, 
  pfp, firstName, lastName, addEmoji, showEmojiPicker, setShowEmojiPicker
}: CreatePostModalProps) {
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const allEmojis = [
    "❤️", "✨", "🙌", "🔥", "🌊", "☀️", "😊", "😂", "👍", "👀", 
    "🚀", "💡", "🎉", "🌈", "🍀", "🍕", "☕", "🎮", "🎵", "📸",
    "💪", "🦁", "🌸", "🌙", "⭐", "✅", "📍", "👋", "🙏"
  ];

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="relative bg-[#131313]/95 border border-white/10 w-full max-w-[540px] h-fit rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300 backdrop-blur-xl">
        
        {/* HEADER */}
        <div className="relative flex items-center justify-center p-4 border-b border-white/5 bg-white/[0.02] shrink-0">
          <span className="text-sm font-medium text-zinc-400 tracking-widest ">
            Create New Post
          </span>
          <button 
            onClick={onClose} 
            className="absolute right-4 p-2 hover:bg-white/10 rounded-full transition-all text-white/50 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* SCROLLABLE CONTENT AREA - REMOVED space-y-5 */}
        <div className="p-6 overflow-y-auto flex-1 no-scrollbar">
          
          {/* 1. USER INFO - Added mb-4 */}
          <div className="flex items-center gap-3 ml-1 mb-4">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-purple-500/50 bg-zinc-900 shadow-lg">
              <img src={pfp || "https://wallpaperaccess.com/full/1128330.jpg"} className="w-full h-full object-cover" alt="User" />
            </div>
            <div className="flex flex-col">
              <p className="font-bold text-sm text-white leading-tight">{firstName} {lastName}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <Sparkles size={10} className="text-purple-400" />
                <span className="text-[10px] text-purple-400/80 font-bold uppercase tracking-tight">Post Author</span>
              </div>
            </div>
          </div>

          {/* 2. TEXT BOX AREA - Added mb-2 (Adjust this value for more/less space) */}
          <div className="flex flex-col bg-white/[0.03] border border-white/5 rounded-2xl p-4 mb-4 focus-within:border-purple-500/30 transition-colors group mb-2">
            <textarea 
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="What's on your mind? (Kindness counts! ✨)"
              className="w-full bg-transparent border-none outline-none focus:ring-0 text-base text-gray-200 placeholder:text-zinc-600 resize-none min-h-[80px] leading-relaxed"
            />
          </div>

          {/* 3. IMAGE PREVIEW - Added mt-2 */}
          {previewUrl && (
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/40 group shadow-xl mt-2">
              <img src={previewUrl} className="w-full max-h-[280px] object-contain mx-auto" alt="Preview" />
              <div className="absolute top-2 right-2">
                <button 
                    onClick={() => {setPreviewUrl(null); setSelectedImage(null);}} 
                    className="p-1.5 bg-black/60 hover:bg-red-500 rounded-xl text-white shadow-xl transition-all"
                >
                    <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* 🎨 SCROLLABLE EMOJI PICKER - Added mt-2 */}
          {showEmojiPicker && (
            <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-3 animate-in slide-in-from-bottom-2 duration-300 mt-2">
              <div className="flex flex-wrap gap-3 max-h-[100px] overflow-y-auto no-scrollbar">
                {allEmojis.map(emoji => (
                  <button 
                    key={emoji} 
                    onClick={() => addEmoji(emoji)} 
                    className="text-xl hover:scale-125 transition-transform p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
        </div>

        {/* 4. FOOTER */}
        <div className="p-4 border-t border-white/5 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-2.5 rounded-xl border border-white/5 transition-all ${showEmojiPicker ? 'bg-yellow-500/10 text-yellow-500 shadow-inner' : 'bg-white/[0.02] text-zinc-400 hover:text-white'}`}
            >
              <Smile size={20} />
            </button>

            {!previewUrl && (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 items-center justify-center gap-2 py-2.5 border border-white/5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] transition-all group"
                >
                    <ImageIcon size={18} className="text-purple-500" />
                    <span className="text-xs font-bold text-zinc-400 group-hover:text-white ml-1">Photo</span>
                </button>
            )}

            <button 
                onClick={handlePostSubmit}
                disabled={isSubmitting || (!postText.trim() && !previewUrl)}
                className={`py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 disabled:grayscale rounded-xl text-xs font-black transition-all shadow-xl text-white  tracking-widest flex items-center justify-center gap-2 active:scale-95 ${previewUrl ? 'flex-1 py-3' : 'w-[100px]'}`}
            >
                {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : (
                    <>
                        <span>Post</span>
                        <Send size={14} />
                    </>
                )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}