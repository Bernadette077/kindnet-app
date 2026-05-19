'use client'
import React, { createContext, useContext, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

// Create the context
const ToastContext = createContext((message: string) => {});

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState({ isVisible: false, message: '' });

  const triggerToast = (message: string) => {
    setToast({ isVisible: true, message });
    setTimeout(() => setToast({ isVisible: false, message: '' }), 3000);
  };

  return (
    <ToastContext.Provider value={triggerToast}>
      {children}
      
      {/* Toast UI rendered directly here */}
      {toast.isVisible && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[30000] flex items-center gap-3 bg-[#1a1a1a] border border-white/10 text-white px-6 py-3 rounded-full shadow-2xl animate-in slide-in-from-top-5 duration-300">
          <CheckCircle2 className="text-green-500" size={18} />
          <p className="text-xs font-bold tracking-wide">{toast.message}</p>
        </div>
      )}
    </ToastContext.Provider>
  );
};

// Hook for easy use in any component
export const useToast = () => useContext(ToastContext);