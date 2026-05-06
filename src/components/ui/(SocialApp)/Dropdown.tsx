"use client";

import { useState, useRef, useEffect } from 'react';
import { MoreVertical, EyeOff, ShieldCheck } from 'lucide-react';

export default function CommentMenu() {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to start/reset the 3-second disappear timer
  const startTimer = () => {
    // Clear any existing timer first
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 500); // 3 seconds
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    // Prevent the click from bubbling up if necessary
    e.stopPropagation();

    if (isVisible) {
      // If already open, clicking again closes it immediately
      setIsVisible(false);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    } else {
      // Open the menu and start the 3-second countdown
      setIsVisible(true);
      startTimer();
    }
  };

  // If user clicks an option, we should probably close the menu immediately
  const handleOptionClick = () => {
    setIsVisible(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="relative">
      <button 
        onClick={handleButtonClick}
        className={`p-1 transition-all duration-200 rounded-lg ${
          isVisible 
            ? 'opacity-100 text-white bg-white/10' 
            : 'text-gray-600 hover:text-white hover:bg-white/5'
        }`}
      >
        <MoreVertical size={14} />
      </button>

      {isVisible && (
        <div 
          className="absolute right-0 top-full mt-1 w-32 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-30 py-1 overflow-hidden animate-in fade-in zoom-in duration-150"
          // Optional: Reset timer if user hovers over the dropdown so it doesn't close while they are reading/choosing
          onMouseEnter={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }}
          onMouseLeave={startTimer}
        >
          <button 
            onClick={handleOptionClick}
            className="w-full text-left px-4 py-2 text-[10px] text-zinc-400 hover:text-white hover:bg-white/5 font-bold flex items-center gap-2 transition-colors"
          >
            <EyeOff size={12}/> Hide Comment
          </button>
          <button 
            onClick={handleOptionClick}
            className="w-full text-left px-4 py-2 text-[10px] text-zinc-400 hover:text-green-500 hover:bg-green-500/5 font-bold flex items-center gap-2 border-t border-white/5 transition-colors"
          >
            <ShieldCheck size={12}/> Marked as Safe
          </button>
        </div>
      )}
    </div>
  );
}