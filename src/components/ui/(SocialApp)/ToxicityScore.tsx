'use client'
import React from 'react';
import { ShieldCheck, X, Edit3, Send, Info } from 'lucide-react';

interface ToxicityProps {
  score: number;
  category: string;
  userComment: string; 
  isOpen: boolean;
  onClose: () => void;
  onPostAnyway: () => void; 
}

export default function ToxicityScore({ score, category, userComment, isOpen, onClose, onPostAnyway }: ToxicityProps) {
  if (!isOpen) return null;

  const getLevelInfo = (val: number) => {
    if (val <= 0.3) return { label: 'Low', color: 'text-green-500' };
    if (val <= 0.6) return { label: 'Medium', color: 'text-yellow-500' };
    return { label: 'High', color: 'text-red-500' };
  };

  const level = getLevelInfo(score);
  const rotation = (score * 180) - 90;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-6 overflow-hidden">
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} />

      {/* Main Container: Removed flex-col scroll logic to keep it static */}
      <div className="relative bg-[#0A0A0A] w-full max-w-[480px] rounded-[40px] border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300 mt-15">
        
        {/* Header */}
        <div className="p-5 flex justify-between items-center border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3 ml-2">
            <ShieldCheck size={20} className="text-[#B620C4]" />
            <span className="text-white text-sm font-bold uppercase tracking-tight">Cyberbullying Detection</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors mr-2">
            <X size={22} />
          </button>
        </div>

        {/* Content Body: Removed overflow-y-auto and scrollbar-hide to stop scrolling */}
        <div className="p-1 flex flex-col items-center px-10">
          
          {/* GAUGE */}
          <div className="relative w-72 h-36 overflow-hidden mb-2 mt-2 shrink-0">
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

          {/* SCORE & LEVEL */}
          <div className="text-center mb-4">
            <h2 className="text-7xl font-black text-white tracking-tighter leading-none">{score.toFixed(2)}</h2>
            <p className={`mt-4 text-[11px] font-bold uppercase tracking-[0.25em] ${level.color}`}>
              {level.label} Toxicity Detected
            </p>
          </div>

          {/* CATEGORY & BUTTONS SECTION */}
          <div className="w-full space-y-4 mb-4">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest text-center">Detected Category</p>
            <div className="w-full py-4 rounded-2xl bg-[#B620C4] text-white text-xs font-black text-center shadow-lg uppercase tracking-widest">
              {category}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={onClose} 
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

          {/* RETRIEVED COMMENT */}
          <div className="w-full p-5 bg-white/[0.03] border border-white/10 rounded-3xl mb-4">
            <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">Your Comment:</p>
            <p className="text-[14px] text-gray-200 italic leading-relaxed">"{userComment}"</p>
          </div>

          {/* DISCLAIMER */}
          <div className="flex items-center justify-center gap-2 px-4 opacity-40 mb-4">
            <Info size={12} className="shrink-0" />
            <p className="text-[9px] text-zinc-400 uppercase font-bold tracking-tighter">
              AI-generated score for community safety.
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
}