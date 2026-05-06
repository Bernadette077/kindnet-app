"use client";

import { useState, useRef, useEffect } from 'react';
import { MoreVertical, EyeOff, ShieldCheck } from 'lucide-react';

export default function CommentMenu() {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Function to close the menu and clear any existing timers
  const closeMenu = () => {
    setIsVisible(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleButtonClick = () => {
    if (isVisible) {
      closeMenu();
    } else {
      setIsVisible(true);
      // Start 3-second countdown to auto-close after clicking to open
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 500);
    }
  };

  // Cleanup timer if component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="relative">
      <button 
        onClick={handleButtonClick}
        className={`p-1 transition-all duration-200 rounded-lg hover:bg-white/5 ${
          isVisible 
            ? 'opacity-100 text-white bg-white/10' 
            : 'opacity-0 group-hover:opacity-100 text-gray-600 hover:text-white'
        }`}
      >
        <MoreVertical size={14} />
      </button>

      {isVisible && (
        <div 
          className="absolute right-0 top-full mt-1 w-32 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-30 py-1 overflow-hidden animate-in fade-in zoom-in duration-150"
          onMouseEnter={() => {
            // Optional: stop the timer if they are actually interacting with the menu
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
          }}
          onMouseLeave={() => {
            // Restart timer if they leave the menu area
            timeoutRef.current = setTimeout(closeMenu, 1000);
          }}
        >
          <button 
            onClick={() => { alert("Comment Hidden"); closeMenu(); }}
            className="w-full text-left px-4 py-2 text-[10px] text-zinc-400 hover:text-white hover:bg-white/5 font-bold flex items-center gap-2 transition-colors"
          >
            <EyeOff size={12}/> Hide
          </button>
          <button 
            onClick={() => { alert("Marked as Safe"); closeMenu(); }}
            className="w-full text-left px-4 py-2 text-[10px] text-zinc-400 hover:text-green-500 hover:bg-green-500/5 font-bold flex items-center gap-2 border-t border-white/5 transition-colors"
          >
            <ShieldCheck size={12}/> Safe
          </button>
        </div>
      )}
    </div>
  );
}