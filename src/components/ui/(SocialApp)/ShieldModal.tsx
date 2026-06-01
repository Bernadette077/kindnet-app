'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Shield, ShieldAlert, Wallet, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ShieldModal({ isOpen, onClose, onConfirm, cost, currentBalance }: any) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => { setMounted(true); }, []);
  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl w-full max-w-[400px] p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-sm uppercase tracking-widest text-white flex items-center gap-2">
            <Shield size={16} className="text-blue-500" /> Digital Shield
          </h3>
          <X size={18} className="cursor-pointer text-gray-600 hover:text-white" onClick={onClose} />
        </div>

        {step === 1 && (
          <div className="animate-in fade-in duration-300">
            <p className="text-xs text-gray-300 mb-6 leading-relaxed">
              Activate a <strong>24-hour Digital Shield</strong> to protect this post from toxic comments. 
              Our AI will automatically hide bullying and penalize the aggressors.
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-500/10 rounded-lg"><ShieldAlert size={16} className="text-blue-500" /></div>
                <div>
                  <p className="text-[11px] font-bold text-white uppercase">AI Toxicity Block</p>
                  <p className="text-[10px] text-gray-500">Toxic comments are instantly hidden from view.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 bg-red-500/10 rounded-lg"><Wallet size={16} className="text-red-400" /></div>
                <div>
                  <p className="text-[11px] font-bold text-white uppercase">Automatic Penalty</p>
                  <p className="text-[10px] text-gray-500">Aggressors lose Kindness Points and may be restricted.</p>
                </div>
              </div>
            </div>

            <button onClick={() => setStep(2)} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[11px] font-bold hover:bg-blue-700">
              Activate Shield • {cost} KP
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in duration-300">
            <p className="text-xs text-gray-400 mb-6 text-center">Confirm to activate protection for this post for 24 hours.</p>
            <button onClick={onConfirm} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[11px] font-bold">
              Confirm Shield Activation
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}