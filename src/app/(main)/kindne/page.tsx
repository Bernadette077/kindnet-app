'use client'
import React from 'react';
import { Heart, Zap, Target, Award, Plus, ArrowUpRight } from 'lucide-react';

export default function KindnessPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-white p-6 relative overflow-hidden">
      {/* Dynamic Background Glows to enhance glass effect */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#B620C4]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-12 relative z-10">
        
        {/* HEADER: Floating Glass Title */}
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase italic">Mission Control</h1>
            <p className="text-white/40 text-sm font-medium">Elevate the world through small acts.</p>
          </div>
          <div className="hidden md:flex gap-4">
             <div className="px-6 py-3 bg-white/[0.03] border border-white/10 backdrop-blur-md rounded-2xl flex items-center gap-3">
                <div className="h-2 w-2 bg-[#B620C4] rounded-full animate-pulse shadow-[0_0_8px_#B620C4]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Live Streak: 12 Days</span>
             </div>
          </div>
        </header>

        {/* TOP SECTION: The "Status Orb" & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Glass Orb Card */}
          <div className="lg:col-span-2 relative group overflow-hidden bg-gradient-to-br from-white/[0.08] to-transparent border border-white/10 rounded-[3rem] p-10 backdrop-blur-3xl shadow-2xl">
            <div className="flex flex-col md:flex-row gap-10 items-center">
              <div className="relative">
                {/* Circular Progress Orb */}
                <div className="w-40 h-40 rounded-full border-[10px] border-white/5 flex items-center justify-center relative">
                  <div className="absolute inset-0 rounded-full border-[10px] border-[#B620C4] border-t-transparent -rotate-45 shadow-[0_0_20px_rgba(182,32,196,0.5)]" />
                  <Heart size={48} className="text-[#B620C4] fill-[#B620C4]/20" />
                </div>
              </div>
              
              <div className="space-y-4 text-center md:text-left">
                <h2 className="text-5xl font-black tracking-tighter">2,450 <span className="text-lg text-white/30 tracking-normal font-medium">KP</span></h2>
                <p className="text-white/50 text-sm max-w-xs leading-relaxed">
                  You are 550 points away from the <strong>Global Guardian</strong> tier.
                </p>
                <button className="px-8 py-3 bg-[#B620C4] hover:bg-[#d126e0] transition-all text-[11px] font-black uppercase tracking-widest rounded-full shadow-[0_10px_20px_rgba(182,32,196,0.3)]">
                  Claim Daily Bonus
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats Glass Panel */}
          <div className="bg-white/[0.03] border border-white/10 rounded-[3rem] p-8 backdrop-blur-xl flex flex-col justify-between">
            <div className="space-y-6">
              <StatRow icon={<Zap size={16}/>} label="Total Impact" value="142 Acts" color="text-yellow-400" />
              <StatRow icon={<Target size={16}/>} label="Active Missions" value="3" color="text-blue-400" />
              <StatRow icon={<Award size={16}/>} label="World Rank" value="#412" color="text-[#B620C4]" />
            </div>
            <div className="pt-6 border-t border-white/5 mt-4">
              <p className="text-[9px] font-black text-white/20 uppercase tracking-tighter">Top 2% Globally</p>
            </div>
          </div>
        </div>

        {/* MISSION GRID: The "Cards" */}
        <section className="space-y-6">
          <h3 className="text-xl font-bold px-2 flex items-center gap-2">
            <Plus size={20} className="text-[#B620C4]" /> Active Directives
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <MissionCard 
              title="Echo Positivity" 
              desc="Identify 3 users with high 'Victim Tendency' scores and send supportive messages." 
              pts="250" 
              tag="Social"
            />
            <MissionCard 
              title="Nature's Ally" 
              desc="Upload a photo doing something kind for the environment." 
              pts="500" 
              tag="Physical"
              featured
            />
            <MissionCard 
              title="Silent Supporter" 
              desc="Endorse 5 people in your circle for their 'Kind Soul' attributes." 
              pts="150" 
              tag="Community"
            />
          </div>
        </section>

      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatRow({ icon, label, value, color }: any) {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-white/5 ${color} group-hover:scale-110 transition-transform`}>{icon}</div>
        <span className="text-xs font-bold text-white/40">{label}</span>
      </div>
      <span className="text-sm font-black italic">{value}</span>
    </div>
  );
}

function MissionCard({ title, desc, pts, tag, featured }: any) {
  return (
    <div className={`group relative p-8 rounded-[2.5rem] border backdrop-blur-2xl transition-all duration-500 hover:-translate-y-2 ${
      featured 
      ? 'bg-gradient-to-br from-[#B620C4]/20 to-transparent border-[#B620C4]/30' 
      : 'bg-white/[0.02] border-white/10 hover:border-white/20'
    }`}>
      <div className="flex justify-between items-start mb-10">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">{tag}</span>
        <div className="p-2 bg-white/5 rounded-full text-white/20 group-hover:text-[#B620C4] transition-colors">
          <ArrowUpRight size={18} />
        </div>
      </div>
      
      <h4 className="text-xl font-black mb-3 leading-tight">{title}</h4>
      <p className="text-xs text-white/40 leading-relaxed mb-8">{desc}</p>
      
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <span className="text-xs font-black text-[#B620C4]">{pts} KP</span>
        <button className="text-[10px] font-black uppercase text-white/20 group-hover:text-white transition-colors">Begin Mission</button>
      </div>
    </div>
  );
}