'use client'
import React, { createContext, useContext, useState, useCallback } from 'react';

// 1. Added 'mission' to the allowed types
type ToastType = 'success' | 'error' | 'warning' | 'mission'; 
const ToastContext = createContext((message: string, type: ToastType = 'success') => {});

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' as ToastType });

  const triggerToast = useCallback((message: string, type: ToastType = 'success') => {
    setToast({ isVisible: true, message, type });
    setTimeout(() => setToast({ isVisible: false, message: '', type: 'success' }), 5000);
  }, []); 

  return (
    <ToastContext.Provider value={triggerToast}>
      {children}
      
      {toast.isVisible && (
        <div className={`fixed top-24 right-6 z-[30000] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 ${
          toast.type === 'error' 
            ? 'bg-red-950/20 border-red-500/40 text-red-200' 
            : toast.type === 'warning'
            ? 'bg-yellow-950/20 border-yellow-500/40 text-yellow-200' 
            : toast.type === 'mission' // 2. Added the Purple Mission Styling
            ? 'bg-purple-950/40 border-[#B620C4]/50 text-purple-200'
            : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
        }`}>
          <div className="relative flex h-3 w-3 items-center justify-center shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                toast.type === 'error' ? 'bg-red-400' 
                : toast.type === 'warning' ? 'bg-yellow-400' 
                : toast.type === 'mission' ? 'bg-[#B620C4]' 
                : 'bg-emerald-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
                toast.type === 'error' ? 'bg-red-500' 
                : toast.type === 'warning' ? 'bg-yellow-500' 
                : toast.type === 'mission' ? 'bg-[#B620C4]' 
                : 'bg-emerald-500'
            }`}></span>
          </div>
          <p className="text-sm font-semibold tracking-wide">{toast.message}</p>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);