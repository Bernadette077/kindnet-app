'use client'
import React, { useRef, useState } from 'react';
import { X, ImageIcon, Smile } from 'lucide-react';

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
  showEmojiPicker: boolean;               // <--- ADD THIS
  setShowEmojiPicker: (show: boolean) => void; // <--- ADD THIS
}

export default function CreatePostModal({
  isOpen, onClose, postText, setPostText, previewUrl, 
  setPreviewUrl, setSelectedImage, handlePostSubmit, isSubmitting, pfp, firstName, lastName, addEmoji
}: CreatePostModalProps) {
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const commonEmojis = ["❤️", "✨", "🙌", "🔥", "🌊", "☀️", "😊", "😂", "👍", "👀"];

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
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-[#121212]/98 border border-gray-800 w-full max-w-[520px] rounded-2xl shadow-2xl overflow-visible animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h2 className="text-sm font-bold mx-auto text-white">Create Post</h2>
          <button onClick={onClose} className="absolute right-4 p-1.5 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors text-white">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* User Info */}
<div className="flex items-center gap-3">
  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#B620C4]/30 bg-zinc-800">
    <img 
      src={pfp || "https://wallpaperaccess.com/full/1128330.jpg"} 
      className="w-full h-full object-cover" 
      alt={`${firstName} ${lastName}`} 
      // This helps if the image URL itself is broken
      onError={(e) => {
        (e.target as HTMLImageElement).src = "https://wallpaperaccess.com/full/1128330.jpg";
      }}
    />
  </div>
  {/* Combined Name Display with Fallback */}
  <p className="font-bold text-sm text-white">
    {firstName && lastName ? `${firstName} ${lastName}` : "Loading name..."}
  </p>
</div>

          {/* 1. Text Area with Inline Emoji Icon */}
          <div className="relative flex flex-col">
            <div className="flex items-start gap-2">
              <textarea 
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="What's on your mind? (Kindness counts! ✨)"
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-base text-white placeholder:text-gray-600 resize-none min-h-[80px]"
              />
              <div className="relative pt-1">
                <button 
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="text-gray-500 hover:text-yellow-500 transition-colors"
                >
                  <Smile size={24} />
                </button>

                {showEmojiPicker && (
                  <div className="absolute top-10 right-0 bg-[#1a1a1a] border border-gray-700 p-2 rounded-xl shadow-xl flex gap-2 z-50 animate-in fade-in slide-in-from-top-2">
                    {commonEmojis.map(emoji => (
                      <button 
                        key={emoji} 
                        onClick={() => { addEmoji(emoji); setShowEmojiPicker(false); }} 
                        className="hover:scale-125 transition-transform text-xl"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2. Photo Section - Now placed above the post button/options bar */}
          {previewUrl && (
            <div className="relative rounded-xl overflow-hidden border border-gray-700 bg-black/20 group">
              <img src={previewUrl} className="w-full max-h-[300px] object-contain mx-auto" alt="Preview" />
              <button 
                onClick={() => {setPreviewUrl(null); setSelectedImage(null);}} 
                className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />

          {/* Bottom Bar (Add to post section) */}
          {!previewUrl && (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-between p-3 border border-gray-800 rounded-xl bg-black/20 cursor-pointer hover:bg-white/[0.05] transition-colors"
            >
              <span className="text-sm font-bold text-gray-300">Add to your post</span>
              <ImageIcon size={20} className="text-green-500" />
            </div>
          )}

          {/* Submit Button */}
          <button 
            onClick={handlePostSubmit}
            disabled={isSubmitting || (!postText.trim() && !previewUrl)}
            className="w-full py-3 bg-[#B620C4] hover:bg-[#8e1a99] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-sm font-bold transition-all shadow-lg shadow-[#B620C4]/20 text-white"
          >
            {isSubmitting ? "Posting..." : "Post to Feed"}
          </button>
        </div>
      </div>
    </div>
  );
}