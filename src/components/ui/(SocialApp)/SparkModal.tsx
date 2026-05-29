'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, TrendingUp, Award, Wallet } from 'lucide-react'; // Added Wallet icon

export default function SparkModal({ isOpen, onClose, onConfirm, cost, currentBalance }: any) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl w-full max-w-[400px] p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-sm uppercase tracking-widest text-white flex items-center gap-2">
            <Sparkles size={16} className="text-[#B620C4]" />
            Kindness Spark
          </h3>
          <X size={18} className="cursor-pointer text-gray-600 hover:text-white transition-colors" onClick={onClose} />
        </div>

        {/* BODY */}
        <div className="space-y-6 mb-8">
          <p className="text-xs text-gray-300 leading-relaxed">
            Would you like to activate a Kindness Spark for this post? 
            <br />
            The content will be promoted for <strong className="text-white">24 hours</strong>. 
            <button 
                onClick={() => { window.location.href = '/kindness'; }} 
                className="text-[#B620C4] font-bold ml-1 hover:underline"
            >
            Learn more
            </button>
          </p>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-500/10 rounded-lg"><TrendingUp size={16} className="text-green-500" /></div>
              <div>
                <p className="text-[11px] font-bold text-white uppercase tracking-wider">Amplify Kindness</p>
                <p className="text-[10px] text-gray-500 mt-0.5">The author earns double points for every like received for the next 24 hours.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-500/10 rounded-lg"><Award size={16} className="text-blue-400" /></div>
              <div>
                <p className="text-[11px] font-bold text-white uppercase tracking-wider">Earn Curator Rewards</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Receive a fee in KP as the community engages with this post.</p>
              </div>
            </div>
          </div>
        </div>

        {/* KP BALANCE INDICATOR */}
        <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl mb-4 border border-white/5">
            <div className="flex items-center gap-2 text-gray-400 text-[11px]">
                <Wallet size={14} />
                <span>Your Balance:</span>
            </div>
            <span className={`text-[11px] font-bold ${currentBalance < cost ? 'text-red-400' : 'text-green-400'}`}>
                {currentBalance} KP
            </span>
        </div>

        {/* ACTIONS */}
        <div className="flex gap-2">
          <button 
            onClick={onClose} 
            className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            disabled={currentBalance < cost}
            className="flex-1 py-3 bg-[#B620C4] rounded-xl text-[11px] font-bold text-white hover:bg-[#961ba3] transition-all shadow-lg shadow-[#B620C4]/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Spark • {cost} KP
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}