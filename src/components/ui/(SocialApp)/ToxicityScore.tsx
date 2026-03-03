'use client'
import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface ToxicityProps {
  score: number;
  category: string;
  userComment: string; // This retrieves what you've written
  isOpen: boolean;
  onClose: () => void;
}

export default function ToxicityScore({ score, category, userComment, isOpen, onClose }: ToxicityProps) {
  if (!isOpen) return null;

  // Determining Level and Feedback based on score
  const getLevelInfo = (val: number) => {
    if (val <= 0.3) return { label: 'Low', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', feedback: 'COMMUNITY HEALTH IS EXCELLENT' };
    if (val <= 0.6) return { label: 'Medium', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', feedback: 'COMMUNITY HEALTH IS STABLE' };
    return { label: 'High', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', feedback: 'COMMUNITY HEALTH REQUIRES ATTENTION' };
  };

  const level = getLevelInfo(score);
  // Rotation: 0 score points to Green (left), 1 score points to Red (right)
  const rotation = (score * 180) - 90;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-[#0A0A0A] w-full max-w-[420px] rounded-[32px] border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="p-5 flex justify-between items-center border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#B620C4]" />
            <span className="text-white text-xs font-bold uppercase tracking-tight">Cyberbullying Detection</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 flex flex-col items-center">
          
          {/* GAUGE: Green -> Yellow -> Red */}
          <div className="relative w-72 h-36 overflow-hidden mb-4">
            {/* The Arc Segments */}
            <svg viewBox="0 0 100 50" className="w-full h-full">
              {/* Green Segment (Left) */}
              <path d="M 10 50 A 40 40 0 0 1 36.6 15.4" fill="none" stroke="#22c55e" strokeWidth="8" />
              {/* Yellow Segment (Middle) */}
              <path d="M 36.6 15.4 A 40 40 0 0 1 63.4 15.4" fill="none" stroke="#eab308" strokeWidth="8" />
              {/* Red Segment (Right) */}
              <path d="M 63.4 15.4 A 40 40 0 0 1 90 50" fill="none" stroke="#ef4444" strokeWidth="8" />
            </svg>
            
            {/* The Needle */}
            <div 
              className="absolute bottom-0 left-1/2 w-1.5 h-28 bg-white origin-bottom rounded-full transition-transform duration-1000 ease-out z-20 shadow-[0_0_15px_rgba(255,255,255,0.5)]"
              style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
            >
               <div className="w-4 h-4 bg-white rounded-full absolute -top-1 -left-1.5 shadow-[0_0_10px_white]" />
            </div>
          </div>

          {/* SCORE & LEVEL */}
          <div className="text-center mb-8">
            <h2 className="text-6xl font-black text-white tracking-tighter leading-none">{score.toFixed(2)}</h2>
            <p className={`mt-3 text-xs font-bold uppercase tracking-[0.2em] ${level.color}`}>
              {level.label} Toxicity Detected
            </p>
          </div>

          {/* FEEDBACK STATUS BOX */}
          <div className={`w-full p-4 rounded-2xl mb-6 flex items-center justify-center gap-2 border ${level.border} ${level.bg}`}>
             <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
             <span className={`text-[10px] font-black tracking-widest ${level.color}`}>{level.feedback}</span>
          </div>

          {/* CATEGORY */}
          <div className="w-full mb-6">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2 px-1 text-center">Detected Category</p>
            <div className="py-4 rounded-2xl bg-[#B620C4] text-white text-xs font-black text-center shadow-[0_10px_20px_rgba(182,32,196,0.2)]">
              {category}
            </div>
          </div>

          {/* RETRIEVED COMMENT */}
          <div className="w-full p-5 bg-white/[0.03] border border-white/10 rounded-3xl">
            <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">Your Comment:</p>
            <p className="text-sm text-gray-200 italic leading-relaxed">"{userComment}"</p>
          </div>
        </div>
      </div>
    </div>
  );
}