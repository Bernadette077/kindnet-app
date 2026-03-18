'use client'
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, Users, BarChart2, Heart, Bell, Search, 
  FileText, MessageCircle, ShieldCheck, AlertTriangle, Info, ChevronDown, Calendar
} from 'lucide-react';
import { Button } from "@/components/ui/(LandingPage)/button";

export default function ReimaginedAnalyticsPage() {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState('victim');
  const natureImg = "https://wallpaperaccess.com/full/1128330.jpg";

  return (
    <div className="flex h-screen bg-[#000000] text-white overflow-hidden font-sans relative">
      
      {/* BACKGROUND GLOWS FOR DEPTH */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#B620C4]/5 blur-[150px] rounded-full pointer-events-none" />

      {/* 1. SIDEBAR - Navigation */}
      <aside className="flex flex-col items-center py-6 bg-[#09090b] border-r border-[#1d1d20] w-20 lg:w-72 flex-shrink-0 z-20 transition-all duration-300">
        <div className="h-10 lg:h-15 flex items-center justify-center lg:justify-start lg:px-9 w-full mb-10">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-full border-2 border-[#B620C4] shadow-[0_0_10px_rgba(182,32,196,0.5)] flex-shrink-0" />
            <h1 className="text-2xl font-black tracking-tighter text-white hidden lg:block leading-none">
              KindNet<span className="text-[#B620C4]">.</span>
            </h1>
          </Link>
        </div>

        <nav className="flex flex-col items-center lg:items-stretch w-full gap-2 lg:px-4">
          <NavItem href="/dashboard" icon={<Home size={20}/>} label="Home" active={pathname === '/dashboard'} />
          <NavItem href="/friends" icon={<Users size={20}/>} label="Friends" active={pathname === '/friends'} />
          <NavItem href="/analytics" icon={<BarChart2 size={20}/>} label="Analytics" active={true} />
          <NavItem href="/kindness" icon={<Heart size={20}/>} label="Kindness" active={pathname === '/kindness'} />
        </nav>
      </aside>

      {/* 2. MAIN ANALYTICS CONTENT */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative z-10 bg-[#000000]">
        <header className="sticky top-0 z-30 h-16 flex justify-between items-center px-8 bg-black/40 backdrop-blur-md border-b border-[#1d1d20]">
          <h2 className="text-xl font-bold tracking-tight">Bullying Analytics</h2>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-white/60">
              <Calendar size={14} />
              <span>Last 7 days</span>
              <ChevronDown size={14} />
            </div>
            <div className="relative cursor-pointer group">
              <Bell className="text-[#4b4b4b] group-hover:text-white transition-colors" size={20} />
              <div className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 bg-[#B620C4] rounded-full shadow-[0_0_8px_#B620C4]" />
            </div>
            <img src={natureImg} className="h-8 w-8 rounded-full border border-[#1d1d20] object-cover" alt="User" />
          </div>
        </header>

        <div className="px-8 py-10 max-w-4xl mx-auto space-y-8">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight">Digital Wellbeing</h1>
            <p className="text-[#4b4b4b] text-sm">Reviewing your community interactions and sentiment scores.</p>
          </div>

          {/* ANALYTICS CARDS ROW */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<FileText className="text-blue-400" />} label="Total Posts" value="45" />
            <StatCard icon={<MessageCircle className="text-teal-400" />} label="Comments" value="128" />
            <StatCard icon={<ShieldCheck className="text-green-400" />} label="Safe" value="84%" />
            <StatCard icon={<AlertTriangle className="text-[#B620C4]" />} label="Toxic" value="5" />
          </div>

          {/* COMMENT DISTRIBUTION BARS */}
          <section className="bg-[#09090b] border border-[#1d1d20] rounded-[2rem] p-8">
            <h3 className="text-lg font-bold mb-6">Comment Distribution</h3>
            <div className="space-y-6">
              <ProgressBar label="Safe Interactions" value={84} total="108" color="bg-green-500" />
              <ProgressBar label="Warnings Received" value={12} total="15" color="bg-orange-500" />
              <ProgressBar label="Toxic/Flagged" value={4} total="5" color="bg-[#B620C4]" />
            </div>
          </section>

          {/* TENDENCY SCORE SECTION */}
          <section className="bg-[#09090b] border border-[#1d1d20] rounded-[2rem] p-8">
            <div className="flex gap-2 mb-10 bg-black/40 p-1 rounded-xl w-fit border border-[#1d1d20]">
              <button 
                onClick={() => setActiveTab('victim')}
                className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'victim' ? 'bg-[#1d1d20] text-white shadow-lg' : 'text-[#4b4b4b] hover:text-white'}`}
              >
                Victim Tendency
              </button>
              <button 
                onClick={() => setActiveTab('bully')}
                className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'bully' ? 'bg-[#1d1d20] text-white shadow-lg' : 'text-[#4b4b4b] hover:text-white'}`}
              >
                Bully Tendency
              </button>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-10">
              {/* SPEEDOMETER GAUGE */}
              <div className="relative w-64 h-32 overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 rounded-full border-[18px] border-[#1d1d20]" />
                <div 
                  className="absolute top-0 left-0 w-64 h-64 rounded-full border-[18px] border-transparent border-l-green-500 border-t-yellow-500 rotate-[45deg]" 
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' }}
                />
                <div className="absolute bottom-0 left-1/2 w-1 h-20 bg-white origin-bottom -translate-x-1/2 -rotate-[50deg] rounded-full shadow-[0_0_10px_white]" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full border-2 border-black" />
              </div>

              <div className="flex-1 space-y-4">
                <h3 className="text-xl font-bold">Your Score is <span className="text-green-400">Low</span></h3>
                <p className="text-sm text-[#a1a1aa] leading-relaxed">
                  You are currently in a very safe digital environment. Most interactions on your posts are supportive.
                </p>
                <div className="bg-green-500/5 border border-green-500/20 p-4 rounded-xl flex items-center gap-3">
                  <span className="text-lg">✨</span>
                  <p className="text-[10px] font-bold text-green-400/80 uppercase tracking-tight">Community health is excellent</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* 3. RIGHT SIDEBAR - Social Context */}
      <aside className="hidden xl:flex w-80 bg-[#09090b] border-l border-[#1d1d20] p-6 flex-col gap-8">
        <section>
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-[10px] font-bold text-[#4b4b4b] uppercase tracking-[0.2em]">Friend Request</h3>
            <button className="text-[10px] text-[#B620C4] font-bold">SEE ALL</button>
          </div>
          <div className="bg-[#121214] border border-[#1d1d20] rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#B620C4] to-[#4a0e50] flex items-center justify-center text-[10px] font-bold">SC</div>
              <div>
                <p className="text-sm font-bold">Sarah Chan</p>
                <p className="text-[10px] text-[#4b4b4b]">Active 22 weeks ago</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1 bg-[#B620C4] hover:bg-[#a11cb1] text-white text-xs h-8 rounded-lg font-bold">Accept</Button>
              <Button variant="outline" className="flex-1 border-[#1d1d20] bg-transparent text-white text-xs h-8 rounded-lg hover:bg-white/5">Decline</Button>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-[#4b4b4b] uppercase tracking-[0.2em] mb-5">Suggested for you</h3>
          <div className="flex flex-col gap-5">
            <SuggestItem name="Rosy Bakery" handle="@rosy_baker" img={natureImg} />
            <SuggestItem name="Bernard Yeap" handle="@bernard_ypc" img={natureImg} />
          </div>
        </section>
      </aside>
    </div>
  );
}

// --- HELPER COMPONENTS ---

function NavItem({ href, icon, label, active }: { href: string, icon: any, label: string, active: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${active ? 'bg-[#1d1d20] text-white' : 'text-[#4b4b4b] hover:text-white hover:bg-[#121214]'}`}>
      <span className={active ? 'text-[#B620C4]' : ''}>{icon}</span>
      <span className="text-sm font-semibold hidden lg:block">{label}</span>
    </Link>
  );
}

function StatCard({ icon, label, value }: any) {
  return (
    <div className="bg-[#09090b] border border-[#1d1d20] p-4 rounded-2xl flex items-center gap-4">
      <div className="p-2 bg-white/5 rounded-xl">{icon}</div>
      <div>
        <p className="text-[9px] font-bold text-[#4b4b4b] uppercase tracking-widest">{label}</p>
        <h4 className="text-xl font-black">{value}</h4>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, total, color }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-bold text-[#4b4b4b] uppercase tracking-wider">
        <span>{label}</span>
        <span>{total} ({value}%)</span>
      </div>
      <div className="h-2 w-full bg-[#1d1d20] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function SuggestItem({ name, handle, img }: { name: string, handle: string, img: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src={img} className="h-8 w-8 rounded-full" alt="" />
        <div className="min-w-0">
          <p className="text-xs font-bold truncate">{name}</p>
          <p className="text-[10px] text-[#4b4b4b] truncate">{handle}</p>
        </div>
      </div>
      <button className="text-[10px] font-black text-[#B620C4] uppercase tracking-tighter hover:underline">Add</button>
    </div>
  );
}