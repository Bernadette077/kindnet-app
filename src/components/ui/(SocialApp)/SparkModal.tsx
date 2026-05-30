'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, TrendingUp, Award, Wallet, ArrowRight, ArrowLeft } from 'lucide-react';

export default function SparkModal({ isOpen, onClose, onConfirm, cost, currentBalance }: any) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [sparkNote, setSparkNote] = useState('');
  const MAX_CHARS = 100;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset the modal back to page 1 and clear text every time it opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSparkNote('');
    }
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl w-full max-w-[400px] p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            {/* Show Back Button only on Page 2 */}
            {step === 2 && (
              <ArrowLeft size={16} className="text-gray-500 hover:text-white cursor-pointer transition-colors" onClick={() => setStep(1)} />
            )}
            <h3 className="font-bold text-sm uppercase tracking-widest text-white flex items-center gap-2">
              <Sparkles size={16} className="text-[#B620C4]" />
              Kindness Spark
            </h3>
          </div>
          <X size={18} className="cursor-pointer text-gray-600 hover:text-white transition-colors" onClick={onClose} />
        </div>

        {/* PAGE 1: BENEFITS */}
        {step === 1 && (
          <div className="animate-in slide-in-from-left-4 fade-in duration-300">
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
            
            <div className="flex gap-2">
              <button 
                onClick={onClose} 
                className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => setStep(2)} 
                className="flex-1 py-3 bg-[#B620C4] text-white rounded-xl text-[11px] font-bold hover:bg-[#961ba3] transition-all shadow-lg shadow-[#B620C4]/20 flex items-center justify-center gap-2"
              >
                Continue <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* PAGE 2: REVIEW & CONFIRM */}
        {step === 2 && (
          <div className="animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-[11px] font-bold text-white uppercase tracking-wider mb-2 block">Curator's Note (Optional)</label>
                <textarea
                  placeholder="Why is this post awesome?..."
                  value={sparkNote}
                  onChange={(e) => setSparkNote(e.target.value)}
                  maxLength={MAX_CHARS}
                  className="w-full bg-black/40 border border-gray-700 rounded-xl p-3 text-xs text-white focus:border-[#B620C4] outline-none min-h-[80px] resize-none transition-colors"
                />
                <div className="flex justify-between items-center mt-1 px-1">
                  <p className="text-[9px] text-gray-500">This will be displayed publicly on the post.</p>
                  <p className={`text-[9px] font-medium ${sparkNote.length >= MAX_CHARS ? 'text-red-400' : 'text-gray-500'}`}>
                    {sparkNote.length}/{MAX_CHARS}
                  </p>
                </div>
              </div>

              {/* KP BALANCE INDICATOR */}
              <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5 mt-4">
                  <div className="flex items-center gap-2 text-gray-400 text-[11px]">
                      <Wallet size={14} />
                      <span>Your Kindness Point Balance:</span>
                  </div>
                  <span className={`text-[11px] font-bold ${currentBalance < cost ? 'text-red-400' : 'text-green-400'}`}>
                      {currentBalance} KP
                  </span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={onClose} 
                className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              {/* Notice we pass sparkNote back to FeedPost.tsx here! */}
              <button 
                onClick={() => onConfirm(sparkNote)} 
                disabled={currentBalance < cost}
                className="flex-1 py-3 bg-[#B620C4] text-white rounded-xl text-[11px] font-bold hover:bg-[#961ba3] transition-all shadow-lg shadow-[#B620C4]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Spark • {cost} KP
              </button>
            </div>
          </div>
        )}

      </div>
    </div>,
    document.body
  );
}