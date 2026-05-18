'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, ChevronRight, Check } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => void;
  commentContent?: string;
}

const categories = [
  "Direct Threat", "Harassment or Insult", "Profanity or Curse Words",
  "Bullying or Exclusion", "Defamation or Slander", 
  "Inappropriate or Sexual Content", "Hate Speech or Racism", "Other"
];

export default function ReportModal({ isOpen, onClose, onSubmit, commentContent }: ReportModalProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1); // 1: Confirm, 2: Category, 3: Details
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');

  const resetForm = () => {
    setStep(1);
    setSelectedReason('');
    setDetails('');
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl w-full max-w-[400px] shadow-2xl">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg flex items-center gap-2 text-white">
            <AlertTriangle size={18} className="text-orange-500" /> 
            {step === 1 ? "Confirm Report" : step === 2 ? "Select Category" : "Add Details"}
          </h3>
          <X size={20} className="cursor-pointer hover:text-gray-400 text-gray-500" onClick={() => { onClose(); resetForm(); }} />
        </div>

        {/* STEP 1: CONFIRMATION */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-gray-300">Are you sure you want to report this comment?</p>
            {commentContent && (
              <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                <p className="text-xs text-gray-500 font-bold uppercase mb-2 tracking-wider">Comment Content:</p>
                <p className="text-xs text-gray-200 italic">"{commentContent}"</p>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <button onClick={() => { onClose(); resetForm(); }} className="flex-1 py-3 bg-white/5 rounded-xl text-xs font-bold hover:bg-white/10 text-white transition-all">Cancel</button>
              <button onClick={() => setStep(2)} className="flex-1 py-3 bg-[#B620C4] hover:bg-[#a01cb0] rounded-xl text-xs font-bold text-white transition-all">Yes, Report</button>
            </div>
          </div>
        )}

        {/* STEP 2: CATEGORIES */}
        {step === 2 && (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 mb-2">Why are you reporting this?</p>
            <div className="max-h-[250px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedReason(cat)}
                  className={`w-full text-left p-3 rounded-lg text-xs border flex justify-between items-center transition-all ${
                    selectedReason === cat 
                      ? "bg-[#B620C4] border-transparent text-white" 
                      : "bg-black/40 border-white/5 hover:border-white/20 text-gray-400"
                  }`}
                >
                  {cat}
                  {selectedReason === cat && <Check size={16} />}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setStep(1)} className="flex-1 py-3 bg-white/5 rounded-xl text-xs font-bold hover:bg-white/10 text-white">Back</button>
              <button disabled={!selectedReason} onClick={() => setStep(3)} className="flex-1 py-3 bg-[#B620C4] hover:bg-[#a01cb0] rounded-xl font-bold text-xs disabled:opacity-30 text-white">Next</button>
            </div>
          </div>
        )}

        {/* STEP 3: DETAILS */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-400">Add extra context to help our team review this faster.</p>
            <textarea 
              placeholder="Optional: Provide more details..."
              className="w-full bg-black/40 border border-white/5 rounded-lg p-3 text-xs h-32 focus:border-[#B620C4] outline-none text-white placeholder-gray-600"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
            <div className="flex gap-2">
              <button onClick={() => setStep(2)} className="flex-1 py-3 bg-white/5 rounded-xl text-xs font-bold hover:bg-white/10 text-white">Back</button>
              <button onClick={() => { onSubmit(selectedReason, details); onClose(); resetForm(); }} className="flex-1 py-3 bg-[#B620C4] hover:bg-[#a01cb0] rounded-xl text-xs font-bold text-white">Submit</button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}