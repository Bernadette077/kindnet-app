'use client'
import React, { useEffect } from 'react';
import { ShieldCheck, X, Edit3, Send } from 'lucide-react';
import { useToast } from './ToastContext'; 

interface ToxicityProps {
  score: number;
  category: string;
  userComment: string; 
  isOpen: boolean;
  onClose: () => void;
  onPostAnyway: () => void; 
}

export default function ToxicityScore({ score, category, userComment, isOpen, onClose, onPostAnyway }: ToxicityProps) {
  const triggerToast = useToast();

  // 1. Updated handler with clearer messaging
  const handleCloseClick = () => {
    triggerToast("Comment not posted. \t Please review your comment.", "error");
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      if (score > 0.6) {
        triggerToast("Cyberbullying Analysis: High risk content detected.", "error");
      } else if (score > 0.3) {
        triggerToast("Cyberbullying Analysis: Potential concern detected.", "warning");
      } else {
        // You can keep success or remove it if you prefer not to toast on safe comments
        triggerToast("Cyberbullying Analysis: Comment is safe to post.", "success");
      }
    }
  }, [isOpen, score, triggerToast]);

  const handleBackdropClick = () => {
    triggerToast("Please choose to Edit or Post your comment.", "error");
  };

  if (!isOpen) return null;

  const getLevelInfo = (val: number) => {
    if (val <= 0.3) return { label: 'Low', color: 'text-green-500' };
    if (val <= 0.6) return { label: 'Medium', color: 'text-yellow-500' };
    return { label: 'High', color: 'text-red-500' };
  };

  const level = getLevelInfo(score);
  const rotation = (score * 180) - 90;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-6 overflow-hidden">
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm cursor-pointer" 
        onClick={handleBackdropClick} 
      />

      <div className="relative bg-[#0A0A0A] w-full max-w-[480px] rounded-[40px] border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300 mt-10">
        
        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 ml-5">
            <ShieldCheck size={20} className="text-[#B620C4]" />
            <span className="text-white text-sm font-bold uppercase tracking-tight">Cyberbullying Indicator</span>
          </div>
          {/* 2. Using the updated handleCloseClick function here */}
          <button 
            onClick={handleCloseClick} 
            className="absolute right-3 p-1.5 hover:bg-white/10 rounded-full transition-all mr-3 text-white/40 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-1 flex flex-col items-center px-10">
          <div className="relative w-70 h-36 overflow-hidden mb-2 mt-0 shrink-0">
            <svg viewBox="0 0 100 50" className="w-full h-full">
              <path d="M 10 50 A 40 40 0 0 1 33.5 17.6" fill="none" stroke="#22c55e" strokeWidth="8" />
              <path d="M 33.5 17.6 A 40 40 0 0 1 66.5 17.6" fill="none" stroke="#eab308" strokeWidth="8" />
              <path d="M 66.5 17.6 A 40 40 0 0 1 90 50" fill="none" stroke="#ef4444" strokeWidth="8" />
            </svg>
            <div 
              className="absolute bottom-0 left-1/2 w-2 h-32 bg-white origin-bottom rounded-full transition-transform duration-1000 ease-out z-20 shadow-[0_0_15px_rgba(255,255,255,0.4)]"
              style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
            >
               <div className="w-4 h-4 bg-white rounded-full absolute -top-1 -left-1 shadow-[0_0_10px_white]" />
            </div>
          </div>

          <div className="text-center mb-4">
            <h2 className="text-7xl font-black text-white tracking-tighter leading-none">{score.toFixed(2)}</h2>
            <p className={`mt-4 text-[11px] font-bold uppercase tracking-[0.25em] ${level.color}`}>
              {level.label} Toxicity Detected
            </p>
          </div>

          <div className="w-full space-y-3 mb-3">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest text-center">Detected Category</p>
            <div className="w-full py-4 rounded-2xl bg-[#B620C4] text-white text-xs font-black text-center shadow-lg uppercase tracking-widest">
              {category}
            </div>

            <div className="flex gap-3">
              <button 
               onClick={() => { 
                  triggerToast("Returning to editor. Feel free to refine your comment.", "success"); 
                  onClose(); 
                }}
                className="flex-1 py-4 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-2xl text-white text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-2"
              >
                <Edit3 size={16} />
                Edit Comment
              </button>
              <button 
                onClick={() => { onPostAnyway(); onClose(); }} 
                className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-zinc-300 hover:text-white text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-2"
              >
                <Send size={16} />
                Post Anyway
              </button>
            </div>
          </div>

          <div className="w-full p-5 bg-white/[0.03] border border-white/10 rounded-3xl mb-4">
            <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">Your Comment:</p>
            <p className="text-[14px] text-gray-200 italic leading-relaxed">"{userComment}"</p>
          </div>
        </div>
      </div>
    </div>
  );
}