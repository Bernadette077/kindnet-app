'use client'
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, Users, BarChart2, Heart, Bell, Search, MoreHorizontal, Image, Video
} from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const pathname = usePathname();
  const natureImg = "https://wallpaperaccess.com/full/1128330.jpg";

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans relative">
      
      {/* BACKGROUND VIBE */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#B620C4]/10 blur-[150px] rounded-full pointer-events-none" />

      {/* 1. GLASS SIDEBAR */}
      <aside className="flex flex-col items-center py-6 bg-black/40 backdrop-blur-2xl border-r border-white/10 w-20 lg:w-72 flex-shrink-0 z-20">
        <div className="h-10 lg:h-15 flex items-center justify-center lg:justify-start lg:px-9 w-full mb-10">
          <Link href="/feed" className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-full border-2 border-[#B620C4] shadow-[0_0_15px_rgba(182,32,196,0.6)]" />
            <h1 className="text-2xl font-black tracking-tighter hidden lg:block">KindNet.</h1>
          </Link>
        </div>

        <nav className="flex flex-col items-center lg:items-stretch w-full gap-2 lg:px-4">
          <NavItem href="/feed" icon={<Home size={20}/>} label="Home" active={pathname === '/feed'} />
          <NavItem href="/friends" icon={<Users size={20}/>} label="Friends" active={pathname === '/friends'} />
          <NavItem href="/analytics" icon={<BarChart2 size={20}/>} label="Analytics" active={pathname === '/analytics'} />
          <NavItem href="/kindness" icon={<Heart size={20}/>} label="Kindness" active={pathname === '/kindness'} />
        </nav>
      </aside>

      {/* 2. MAIN FEED */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative z-10">
        <header className="sticky top-0 z-30 h-16 flex justify-between items-center px-8 bg-black/20 backdrop-blur-md border-b border-white/5">
          <h2 className="text-xl font-bold tracking-tight">My Feed</h2>
          <div className="flex items-center gap-6">
            <Search className="text-white/40 hover:text-white cursor-pointer transition-colors" size={20} />
            <div className="relative cursor-pointer group">
              <Bell className="text-white/40 group-hover:text-white transition-colors" size={22} />
              <div className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-[#B620C4] rounded-full shadow-[0_0_10px_#B620C4]" />
            </div>
            <img src={natureImg} className="h-9 w-9 rounded-full object-cover border border-white/20" alt="User" />
          </div>
        </header>

        <div className="px-6 py-8 max-w-2xl mx-auto w-full space-y-8">
          {/* CREATE POST BOX */}
          <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-6 shadow-2xl transition-all hover:border-[#B620C4]/20">
            <div className="flex gap-4 items-start mb-6">
              <img src={natureImg} className="h-10 w-10 rounded-full object-cover ring-1 ring-white/20" alt="User" />
              <textarea 
                placeholder="What kind thing did you do today?" 
                className="flex-1 bg-transparent border-none text-white placeholder:text-white/30 resize-none focus:outline-none focus:ring-0 text-lg leading-relaxed" 
                rows={2}
              />
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-white/40 hover:text-[#B620C4] cursor-pointer transition-all group/item">
                  <Image size={18} />
                  <span className="text-xs font-semibold">Images</span>
                </div>
                <div className="flex items-center gap-2 text-white/40 hover:text-[#B620C4] cursor-pointer transition-all group/item">
                  <Video size={18} />
                  <span className="text-xs font-semibold">Video</span>
                </div>
              </div>
              <button className="bg-[#B620C4] hover:scale-105 active:scale-95 text-white rounded-full px-8 py-2.5 text-sm font-bold shadow-[0_0_25px_rgba(182,32,196,0.4)] transition-all">
                Create Post
              </button>
            </div>
          </div>

          <PostCard 
            author="Mary Choo" handle="@marychoo" date="11 Jan 2026"
            avatar={natureImg} postImage={natureImg}
            caption="Just helped a couple of squirrels today... Small acts of kindness really do make a difference."
          />
        </div>
      </main>

      {/* 3. RIGHT SIDEBAR - Friend Requests & Suggestions */}
      <aside className="hidden xl:flex w-85 bg-black/40 backdrop-blur-2xl border-l border-white/10 p-6 flex-col gap-8 z-20">
        {/* FRIEND REQUEST SECTION */}
        <section>
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Friend Request</h3>
            <button className="text-[10px] text-[#B620C4] font-bold hover:underline">SEE ALL</button>
          </div>
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#B620C4] to-[#4a0e50] flex items-center justify-center text-[10px] font-bold shadow-[0_0_15px_rgba(182,32,196,0.3)]">SC</div>
              <div>
                <p className="text-sm font-bold">Sarah Chan</p>
                <p className="text-[10px] text-white/40">Active 22 weeks ago</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1 bg-[#B620C4] hover:bg-[#a11cb1] text-white text-xs h-8 rounded-lg font-bold transition-transform active:scale-95">Accept</Button>
              <Button variant="outline" className="flex-1 border-white/10 bg-white/5 text-white text-xs h-8 rounded-lg hover:bg-white/10 transition-colors">Decline</Button>
            </div>
          </div>
        </section>

        {/* SUGGESTIONS SECTION */}
        <section>
          <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mb-5">Suggestions</h3>
          <div className="flex flex-col gap-5">
            <SuggestItem name="Rosy Bakery" handle="@rosy_baker" img={natureImg} />
            <SuggestItem name="Bernard Yeap" handle="@bernard_ypc" img={natureImg} />
          </div>
        </section>
      </aside>
    </div>
  );
}

{/* SUB-COMPONENTS */}

function NavItem({ href, icon, label, active }: any) {
  return (
    <Link href={href} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${active ? 'bg-white/10 text-white shadow-[inset_0_0_1px_1px_rgba(255,255,255,0.1)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
      {icon}
      <span className="text-sm font-bold hidden lg:block">{label}</span>
    </Link>
  );
}

function PostCard({ author, handle, date, avatar, postImage, caption }: any) {
  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-3xl transition-all hover:border-white/20">
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={avatar} className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20" alt="" />
          <div>
            <h4 className="text-sm font-bold">{author}</h4>
            <p className="text-[10px] text-white/40 font-semibold uppercase tracking-wider">{handle} • {date}</p>
          </div>
        </div>
        <MoreHorizontal className="text-white/40 cursor-pointer hover:text-white transition-colors" size={18} />
      </div>
      <div className="px-5 pb-5">
        <p className="text-sm text-white/70 leading-relaxed font-medium">{caption}</p>
      </div>
      <img src={postImage} className="w-full h-auto max-h-[500px] object-cover border-y border-white/5" alt="Post" />
      <div className="p-4 flex gap-4 text-white/40 border-t border-white/5">
        <Heart size={18} className="hover:text-[#B620C4] cursor-pointer transition-colors" />
        <Users size={18} className="hover:text-[#B620C4] cursor-pointer transition-colors" />
      </div>
    </div>
  );
}

function SuggestItem({ name, handle, img }: { name: string, handle: string, img: string }) {
  return (
    <div className="flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img src={img} className="h-9 w-9 rounded-full object-cover border border-white/10" alt={name} />
          <div className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-green-500 border-2 border-[#050505] rounded-full" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold truncate text-white/90 group-hover:text-white transition-colors">{name}</p>
          <p className="text-[10px] text-white/40 truncate font-medium">{handle}</p>
        </div>
      </div>
      <button className="text-[11px] font-black text-[#B620C4] uppercase tracking-tighter hover:text-[#d12de0] hover:scale-110 transition-all active:scale-95">
        Add
      </button>
    </div>
  );
}