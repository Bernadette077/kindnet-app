'use client'
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, Users, BarChart2, Heart, Bell, Search, 
  MoreHorizontal, MessageSquare, UserMinus, UserPlus, Filter
} from 'lucide-react';
import { Button } from "@/components/ui/(LandingPage)/button";

export default function FriendsPage() {
  const pathname = usePathname();
  const natureImg = "https://wallpaperaccess.com/full/1128330.jpg";
  const [searchQuery, setSearchQuery] = useState('');

  // Sample Friends Data
  const friends = [
    { id: 1, name: "Sarah Chan", handle: "@sarah_c", acts: 24, status: 'online' },
    { id: 2, name: "Bernard Yeap", handle: "@bernard_ypc", acts: 18, status: 'offline' },
    { id: 3, name: "Rosy Bakery", handle: "@rosy_baker", acts: 142, status: 'online' },
    { id: 4, name: "Mary Choo", handle: "@marychoo", acts: 56, status: 'online' },
    { id: 5, name: "Kevin Vibe", handle: "@kvibe", acts: 9, status: 'offline' },
    { id: 6, name: "Kind Soul", handle: "@soul_kind", acts: 88, status: 'online' },
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans relative">
      
      {/* BACKGROUND VIBE */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#B620C4]/10 blur-[150px] rounded-full pointer-events-none" />

      {/* 1. SIDEBAR (Reused) */}
      <aside className="flex flex-col items-center py-6 bg-black/40 backdrop-blur-2xl border-r border-white/10 w-20 lg:w-72 flex-shrink-0 z-20">
        <div className="h-10 lg:h-15 flex items-center justify-center lg:justify-start lg:px-9 w-full mb-10">
          <Link href="/feed" className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-full border-2 border-[#B620C4] shadow-[0_0_15px_rgba(182,32,196,0.6)]" />
            <h1 className="text-2xl font-black tracking-tighter hidden lg:block">KindNet.</h1>
          </Link>
        </div>
        <nav className="flex flex-col items-center lg:items-stretch w-full gap-2 lg:px-4">
          <NavItem href="/feed" icon={<Home size={20}/>} label="Home" active={pathname === '/feed'} />
          <NavItem href="/friends" icon={<Users size={20}/>} label="Friends" active={pathname === '/friends' || pathname === '/friends'} />
          <NavItem href="/analytics" icon={<BarChart2 size={20}/>} label="Analytics" active={pathname === '/analytics'} />
          <NavItem href="/kindness" icon={<Heart size={20}/>} label="Kindness" active={pathname === '/kindness'} />
        </nav>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
    <main className="flex-1 overflow-y-auto no-scrollbar relative z-10">
    
    {/* GLOBAL HEADER (Matches My Feed exactly) */}
    <header className="sticky top-0 z-30 h-16 flex justify-between items-center px-8 bg-black/20 backdrop-blur-md border-b border-white/5">
        <h2 className="text-xl font-bold tracking-tight">My Friends</h2>
        
        <div className="flex items-center gap-6">
        {/* Global Actions */}
        <div className="relative cursor-pointer group">
            <Bell className="text-white/40 group-hover:text-white transition-colors" size={22} />
            <div className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-[#B620C4] rounded-full shadow-[0_0_10px_#B620C4]" />
        </div>
        <img src={natureImg} className="h-9 w-9 rounded-full object-cover border border-white/20" alt="User" />
        </div>
    </header>

    {/* PAGE CONTENT CONTAINER */}
    <div className="px-8 py-8 max-w-7xl mx-auto">
        
        {/* PAGE TITLE & TOOLBAR SECTION (Below Header) */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
            <h1 className="text-3xl font-black tracking-tight mb-1">Your Circle</h1>
            <p className="text-[11px] text-[#B620C4] font-black uppercase tracking-[0.2em] bg-[#B620C4]/10 w-fit px-3 py-1 rounded-lg">
            {friends.length} Kind Souls
            </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input 
                type="text"
                placeholder="Search friends..."
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-[#B620C4]/50 transition-all shadow-2xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            </div>
            <button className="p-3 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/10 transition-colors shadow-xl">
            <Filter size={20} className="text-white/40" />
            </button>
        </div>
        </div>

        {/* FRIENDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {friends
            .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((friend) => (
            <FriendCard key={friend.id} friend={friend} natureImg={natureImg} />
            ))}
        </div>
    </div>
    </main>

      {/* 3. RIGHT SIDEBAR - Friend Suggestions (Reused Layout) */}
      <aside className="hidden xl:flex w-85 bg-black/40 backdrop-blur-2xl border-l border-white/10 p-6 flex-col gap-8 z-20">
        <section>
          <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-5 px-1">Friend Requests</h3>
          <div className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-black shadow-lg">JD</div>
              <div>
                <p className="text-sm font-bold text-white">John Doe</p>
                <p className="text-[10px] text-white/30 font-medium">Requested 2 days ago</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <Button className="flex-1 bg-[#B620C4] hover:bg-[#a11cb1] text-white text-[11px] h-9 rounded-xl font-black uppercase tracking-wider">Accept</Button>
              <Button variant="outline" className="flex-1 border-white/10 bg-white/5 text-white text-[11px] h-9 rounded-xl font-bold uppercase tracking-wider">Ignore</Button>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}

// --- SUB COMPONENTS ---

function FriendCard({ friend, natureImg }: any) {
  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-6 shadow-2xl backdrop-blur-3xl hover:border-[#B620C4]/30 transition-all group">
      <div className="flex items-start justify-between mb-6">
        <div className="relative">
          <img 
            src={natureImg} 
            className="h-16 w-16 rounded-3xl object-cover ring-1 ring-white/10 group-hover:scale-105 transition-transform duration-300" 
            alt={friend.name} 
          />
          {friend.status === 'online' && (
            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-[3px] border-[#050505] rounded-full" />
          )}
        </div>
        <button className="text-white/20 hover:text-white transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mb-6">
        <h4 className="text-lg font-bold text-white tracking-tight">{friend.name}</h4>
        <p className="text-xs text-white/30 font-bold uppercase tracking-widest">{friend.handle}</p>
      </div>

      <div className="flex items-center gap-2 mb-8 bg-white/[0.03] w-fit px-3 py-1.5 rounded-full border border-white/5">
        <Heart size={14} className="text-[#B620C4] fill-[#B620C4]/20" />
        <span className="text-xs font-black text-white/80">{friend.acts} Acts of Kindness</span>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 bg-white/5 hover:bg-white/10 text-white text-[10px] h-10 rounded-2xl font-black uppercase tracking-widest border border-white/5 transition-all flex items-center justify-center gap-2">
          <MessageSquare size={14} />
          Chat
        </button>
        <button className="px-4 bg-red-500/5 hover:bg-red-500/10 text-red-500/40 hover:text-red-500 text-[10px] h-10 rounded-2xl font-black transition-all border border-red-500/10">
          <UserMinus size={16} />
        </button>
      </div>
    </div>
  );
}
function NavItem({ href, icon, label, active }: any) {
  return (
    <Link href={href} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${active ? 'bg-white/10 text-white shadow-[inset_0_0_1px_1px_rgba(255,255,255,0.1)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
      {icon}
      <span className="text-sm font-bold hidden lg:block">{label}</span>
    </Link>
  );
}