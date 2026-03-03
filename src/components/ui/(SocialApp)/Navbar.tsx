'use client'
import React, { useState } from 'react';
import Link from 'next/link'; 
import { usePathname } from 'next/navigation'; 
import { Home, Heart, Bell, User, BarChart2, Settings, Search, X } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const [activeDrawer, setActiveDrawer] = useState<string | null>(null);

  const activeColor = "text-[#B620C4]";
  const inactiveColor = "text-gray-400 hover:text-white";

  return (
    <>
    <div className="text-white">

      {/* --- TOP NAVIGATION BAR --- */}
      <header className="fixed top-0 w-full h-16 bg-black border-b border-gray-800 z-50 px-4 md:px-8 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">KindNet.</h1>
        </div>

        {/* CENTER NAV ICONS */}
        <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-8">
          
          <Link href="/feeds">
            <Home 
              /* UPDATED LOGIC: Only purple if on /feeds AND no drawer is open */
              className={`${(pathname === '/feeds' || pathname === '/') && !activeDrawer ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <Link href="/analytics">
            <BarChart2 
              className={`${pathname === '/analytics' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24}
            />
          </Link>

          <Link href="/kindness">
            <Heart 
              className={`${pathname === '/kindness' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link>

          <button 
            onClick={() => setActiveDrawer(activeDrawer === 'notifications' ? null : 'notifications')}
            className={`${activeDrawer === 'notifications' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <Bell size={24} />
          </button>

          <button 
            onClick={() => setActiveDrawer(activeDrawer === 'search' ? null : 'search')}
            className={`${activeDrawer === 'search' ? activeColor : inactiveColor} transition-all hover:scale-110`}
          >
            <Search size={24} />
          </button>

          {/* <Link href="/kindness">
            <User 
              className={`${pathname === '/profile' ? activeColor : inactiveColor} cursor-pointer transition-colors`} 
              size={24} 
            />
          </Link> */}
        </nav>

        <div className="flex items-center gap-4">
            <button 
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-all"
              title="Settings"
            >
              <Settings size={22} />
            </button>
        </div>

        {/* --- SLIDING DRAWERS --- */}
      <div className={`fixed top-0 left-0 h-full w-[400px] bg-[#0a0a0a] border-r border-gray-800 z-[60] transition-transform duration-300 ease-in-out transform ${activeDrawer === 'search' ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="p-6 pt-20">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold">Search</h2>
                  <button onClick={() => setActiveDrawer(null)}><X size={20} className="text-gray-500 hover:text-white" /></button>
                </div>
                <div className="relative mb-6">
                  <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                  <input type="text" placeholder="Search @tags..." className="w-full bg-[#1a1a1a] rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none border border-transparent focus:border-[#B620C4]" />
                </div>
                <div className="space-y-4">
                   <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Recent Searches</p>
                   <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer">
                      <div className="w-10 h-10 rounded-full bg-gray-800" />
                      <div><p className="text-sm font-bold">@theofficialmsanne</p><p className="text-[10px] text-gray-500">Andrea Anne Dcruze</p></div>
                   </div>
                </div>
              </div>
            </div>

      {/* Notifications Drawer */}
            <div className={`fixed top-0 left-0 h-full w-[400px] bg-[#0a0a0a] border-r border-gray-800 z-[60] transition-transform duration-300 ease-in-out transform ${activeDrawer === 'notifications' ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="p-6 pt-20">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold">Notifications</h2>
                  <button onClick={() => setActiveDrawer(null)}><X size={20} className="text-gray-500 hover:text-white" /></button>
                </div>
                <div className="space-y-6">
                   <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#B620C4]/20 shrink-0 flex items-center justify-center"><Heart size={16} className="text-[#B620C4]" /></div>
                      <div className="text-sm">
                        <span className="font-bold">night_6927</span> liked your story. <span className="text-gray-500">6d</span>
                      </div>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 shrink-0 flex items-center justify-center"><User size={16} className="text-blue-500" /></div>
                      <div className="text-sm">
                        <span className="font-bold">Egbon Emmanuel</span> sent you a friend request. <span className="text-gray-500">1w</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>

       {/* Invisible Overlay to close drawers */}
      {activeDrawer && (
        <div className="fixed inset-0 z-[55] cursor-default" onClick={() => setActiveDrawer(null)} />
      )}
      </header>
      </div>
    </>
  );
}

export default Navbar;