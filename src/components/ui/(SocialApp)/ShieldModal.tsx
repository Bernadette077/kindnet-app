'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Shield, EyeOff, Scale, Wallet, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ShieldModal({ isOpen, onClose, onConfirm, cost, currentBalance }: any) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => { setMounted(true); }, []);
  
  useEffect(() => {
    if (isOpen) setStep(1);
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl w-full max-w-[400px] p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            {step === 2 && (
              <ArrowLeft size={16} className="text-gray-500 hover:text-white cursor-pointer transition-colors" onClick={() => setStep(1)} />
            )}
            <h3 className="font-bold text-sm uppercase tracking-widest text-white flex items-center gap-2">
              <Shield size={16} className="text-[#3b82f6]" />
              Digital Shield
            </h3>
          </div>
          <X size={18} className="cursor-pointer text-gray-600 hover:text-white transition-colors" onClick={onClose} />
        </div>

        {/* PAGE 1: BENEFITS */}
        {step === 1 && (
          <div className="animate-in slide-in-from-left-4 fade-in duration-300">
            <div className="space-y-6 mb-8">
              <p className="text-xs text-gray-300 leading-relaxed">
                Would you like to activate a <strong>24-hour Digital Shield</strong> on this post? It will protect this post from cyberbullying comments. 
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-blue-500/10 rounded-lg"><EyeOff size={16} className="text-blue-500" /></div>
                  <div>
                    <p className="text-[11px] font-bold text-white uppercase tracking-wider">Block Harmful Comment</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Cyberbullying comments written during this period is hidden</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-amber-500/10 rounded-lg"><Scale size={16} className="text-amber-400" /></div>
                  <div>
                    <p className="text-[11px] font-bold text-white uppercase tracking-wider">Automatic Penalty</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Aggressors lose Kindness Points and may be restricted from interacting in any post.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button onClick={onClose} className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all">Cancel</button>
              <button onClick={() => setStep(2)} className="flex-1 py-3 bg-[#3b82f6] text-white rounded-xl text-[11px] font-bold hover:bg-[#2563eb] transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
                Continue <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* PAGE 2: CONFIRM */}
        {step === 2 && (
          <div className="animate-in slide-in-from-right-4 fade-in duration-300">
            <div className="space-y-4 mb-8">
              <p className="text-xs text-gray-300 text-center">Are you sure you want to activate the Digital Shield?</p>
              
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
              <button onClick={onClose} className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all">Cancel</button>
              <button 
                onClick={onConfirm} 
                disabled={currentBalance < cost}
                className="flex-1 py-3 bg-[#3b82f6] text-white rounded-xl text-[11px] font-bold hover:bg-[#2563eb] transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Activation • {cost} KP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
