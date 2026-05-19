'use client'
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, Check } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Now passing the full comment object so the parent can access the data
  onSubmit: (reason: string, details: string) => void;
  comment: any; 
  onPostAnyway?: () => void;
}

const categories = [
  "Direct Threat", "Harassment or Insult", "Profanity or Curse Words",
  "Bullying or Exclusion", "Defamation or Slander", 
  "Inappropriate or Sexual Content", "Hate Speech or Racism", "Other"
];

export default function ReportModal({ isOpen, onClose, onSubmit, comment }: ReportModalProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');

  const resetForm = () => {
    setStep(1);
    setSelectedReason('');
    setDetails('');
  };

  useEffect(() => { setMounted(true); }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
  <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
    <div className="bg-[#0a0a0a] border border-gray-800 p-6 rounded-2xl w-full max-w-[400px] shadow-2xl">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-sm uppercase tracking-widest text-gray-300 flex items-center gap-2">
          {/* Added Alert Icon here */}
          {step === 1 && <AlertTriangle size={16} className="text-orange-500" />}
          {step === 1 ? "Confirm Report" : step === 2 ? "Select Category" : "Add Details"}
        </h3>
        <X size={18} className="cursor-pointer text-gray-600 hover:text-white" onClick={() => { onClose(); resetForm(); }} />
      </div>

      {/* FLAG CONTENT AT TOP */}
      {step === 1 && comment && (
        <div className="mb-6 bg-[#B620C4]/5 p-4 rounded-xl border border-[#B620C4]/20">
          <p className="text-[9px] text-[#B620C4] font-bold uppercase mb-1">Flagged Content</p>
          <p className="italic text-xs text-gray-200">"{comment.content}"</p>
        </div>
      )}

      {/* STEP 1: CONFIRMATION */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-gray-400">Are you sure you want to report this comment?</p>
          <div className="flex gap-2">
            {/* Cancel button text is now explicitly white */}
            <button 
              onClick={() => { onClose(); resetForm(); }} 
              className="flex-1 py-3 bg-white/5 rounded-xl text-[11px] font-bold text-white hover:bg-white/10 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={() => setStep(2)} 
              className="flex-1 py-3 bg-[#B620C4] rounded-xl text-[11px] font-bold text-white transition-all"
            >
              Yes, Continue
            </button>
          </div>
        </div>
      )}

        {/* STEP 2: CATEGORIES */}
        {step === 2 && (
          <div className="space-y-2">
            <p className="text-[11px] text-gray-400 mb-3">Please select the reason for reporting this comment:</p>
            <div className="max-h-[250px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {categories.map((cat) => (
                <button key={cat} onClick={() => setSelectedReason(cat)} 
                  className={`w-full text-left p-3 rounded-lg text-[11px] border flex justify-between items-center transition-all ${
                    selectedReason === cat ? "bg-[#B620C4] border-transparent text-white" : "bg-[#121212] border-gray-800 text-gray-400"
                  }`}>
                  {cat}
                  {selectedReason === cat && <Check size={14} />}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => setStep(1)} 
                className="flex-1 py-3 bg-white/10 rounded-xl text-[11px] font-bold text-white hover:bg-white/20 transition-all"
              >
                Back
              </button>
              <button 
                disabled={!selectedReason} 
                onClick={() => setStep(3)} 
                className="flex-1 py-3 bg-[#B620C4] rounded-xl font-bold text-[11px] text-white disabled:opacity-30 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DETAILS */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-[11px] text-gray-400">Please provide a description or additional context for your report:</p>
            <textarea 
              placeholder="Provide more details..."
              className="w-full bg-[#121212] border border-gray-800 rounded-lg p-3 text-[11px] h-32 focus:border-[#B620C4] outline-none text-white placeholder-gray-600"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
            <div className="flex gap-2">
              <button 
                onClick={() => setStep(2)} 
                className="flex-1 py-3 bg-white/10 rounded-xl text-[11px] font-bold text-white hover:bg-white/20 transition-all"
              >
                Back
              </button>
              <button 
                onClick={() => { onSubmit(selectedReason, details); onClose(); resetForm(); }} 
                className="flex-1 py-3 bg-[#B620C4] rounded-xl text-[11px] font-bold text-white transition-all"
              >
                Submit Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}