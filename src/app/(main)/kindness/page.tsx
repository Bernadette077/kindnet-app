'use client'
import React, { useState } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import Link from 'next/link'; 
import { 
  Heart, Sparkles, ShieldCheck, MessageCircle, RefreshCcw, 
  Info, CheckCircle2, ShieldAlert, ChevronDown,
  ArrowRight, Users, Zap, ExternalLink, PenTool
} from 'lucide-react';

export default function ReimaginedKindnessPage() {
  const [days] = useState([true, true, true, false, false, false, false]);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* --- SHARED AMBIENT BACKGROUND --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.2] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.3] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar />

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: IMPACT METRICS */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 space-y-4">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
                <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-tr from-[#B620C4] to-blue-500 p-1 mb-4">
                  <div className="w-full h-full rounded-full bg-[#121212] flex items-center justify-center">
                    <Heart size={24} className="text-[#B620C4]" fill="#B620C4/50" />
                  </div>
                </div>

                <h3 className="font-bold text-lg">Community Standing</h3>
                <p className="text-gray-400 text-xs mb-4">Excellent Standing</p>
                
                <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Status</p>
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-[10px] font-bold uppercase">Safe Peer</span>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 space-y-4">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-500 font-bold uppercase tracking-tighter">Attacks Blocked</span>
                      <span className="font-mono text-[#B620C4]">10</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-500 font-bold uppercase tracking-tighter">Kindness Sparks</span>
                      <span className="font-mono text-[#B620C4]">48</span>
                    </div>
                </div>
              </div>

              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3">Community Rules</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed italic">
                  "Kindness points are a measure of your commitment to community safety, not social rank."
                </p>
              </div>
            </div>
          </aside>

          {/* MIDDLE COLUMN: KINDNESS HUB */}
          <main className="w-full max-w-[650px] space-y-6">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h1 className="text-2xl font-black tracking-tight">Kindness Hub</h1>
                    <p className="text-gray-500 text-sm">Every small action helps make the internet better.</p>
                </div>
            </div>

            {/* POINTS & STREAK SECTION */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-3xl p-6 relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Total Balance</span>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-4xl font-black text-white">142</h2>
                    <span className="text-lg font-bold text-white">KP</span>
                  </div>
                </div>

                <div className="flex-1 max-w-sm">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Weekly Streak</h3>
                    <span className="text-[10px] text-[#B620C4] font-bold">10 Days</span>
                  </div>
                  <div className="flex justify-between gap-1.5">
                    {days.map((checked, i) => (
                      <div key={i} className={`h-8 flex-1 rounded-lg flex items-center justify-center border transition-all ${checked ? 'bg-[#B620C4] border-[#B620C4] text-white shadow-[0_0_10px_rgba(182,32,196,0.3)]' : 'bg-white/5 border-white/10 text-gray-600'}`}>
                        {checked ? <CheckCircle2 size={12} /> : <span className="text-[9px] font-bold">{i + 1}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <button className="w-full mt-6 py-3 bg-[#B620C4] hover:bg-[#961ba3] rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg">
                Daily Check-In (+1 KP)
              </button>
            </section>

            {/* DAILY KINDNESS CHALLENGES */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black tracking-[0.2em] text-gray-500 uppercase">Kindness Mission List</h3>
                <span className="text-[10px] font-bold text-gray-600">Refreshes in 14h</span>
              </div>
              
              <div className="space-y-3">
                <MissionCard 
                  icon={<Users size={18} className="text-purple-400"/>} 
                  title="Welcome a new member" 
                  desc="Say 'Welcome' to someone who just posted their first message."
                  progress={0} total={1} reward="1" link="/friend"
                />
                {/* MISSION 1: GRATITUDE POST */}
                <MissionCard 
                  icon={<PenTool size={18} className="text-pink-400"/>} 
                  title="Daily Gratitude Story" 
                  desc="Reflect on your day and share one post about a kind event that happened to you recently."
                  progress={0} total={1} reward="3" link="/feeds"
                />
                <MissionCard 
                  icon={<MessageCircle size={18} className="text-blue-400"/>} 
                  title="Reply with a supportive comment" 
                  desc="Find a post that is receiving criticism and say something encouraging."
                  progress={2} total={3} reward="2" link="/feeds"
                />
                {/* <MissionCard 
                  icon={<RefreshCcw size={18} className="text-green-400"/>} 
                  title="Help someone rephrase a post" 
                  desc="Use the AI tool to help a peer communicate their feelings more kindly."
                  progress={1} total={1} reward="5" link="/tools/rephrase" isComplete
                /> */}
                <MissionCard 
                  icon={<Zap size={18} className="text-green-400"/>} 
                  title="Encourage a positive post" 
                  desc="Give a Kindness Spark to a post that makes you smile."
                  progress={0} total={2} reward="2" link="/feeds"
                />
                <MissionCard 
                  icon={<ShieldAlert size={18} className="text-orange-400"/>} 
                  title="Report harmful content" 
                  desc="Help the moderators by flagging a comment that violates safety."
                  progress={0} total={1} reward="2" link="/feeds"
                />
              </div>
            </section>
          </main>

          {/* RIGHT COLUMN: ACTION SHOP & TIPS */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Actions</h4>
                <div className="space-y-4">
                  <DetailBox 
                    icon={<Sparkles size={18} className="text-teal-400" />}
                    title="Kindness Spark" cost="5"
                    desc="Highlight someone's post to show they are appreciated."
                  />
                  <DetailBox 
                    icon={<ShieldCheck size={18} className="text-[#B620C4]" />}
                    title="Digital Shield" cost="20"
                    desc="Block toxic language on a thread for 24 hours."
                  />
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#B620C4]/20 to-transparent rounded-2xl border border-[#B620C4]/30 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-[#B620C4] rounded-lg">
                    <Info size={14} className="text-white" />
                  </div>
                  <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Kindness Note</h4>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Small points lead to big impact. By completing these actions, you're building a <span className="text-white font-bold">KindNet</span> culture.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// --- UPDATED MISSION CARD COMPONENT ---

function MissionCard({ icon, title, desc, progress, total, reward, isComplete, link }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const percentage = (progress / total) * 100;
  
  return (
    <div 
      className={`rounded-2xl border transition-all duration-200 select-none overflow-hidden ${
        isComplete ? 'bg-green-500/5 border-green-500/20' : 'bg-[#121212]/80 border-gray-800'
      }`}
    >
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-xl h-fit ${isComplete ? 'bg-green-500/20' : 'bg-white/5'}`}>{icon}</div>
          <h4 className={`text-base font-bold tracking-tight ${isComplete ? 'text-green-400' : 'text-white'}`}>{title}</h4>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          <span className="text-sm font-black text-[#B620C4]">+{reward} KP</span>
          <ChevronDown 
            size={18} 
            className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
      </div>
      
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-5 pb-6 space-y-5 border-t border-white/5 pt-5">
          
          {/* Objective Section: Bigger, No Italics */}
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#B620C4]">The Objective</p>
            <p className="text-sm text-gray-300 leading-relaxed font-medium">
              {desc}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Progress</span>
              <span className={`text-xs font-mono ${isComplete ? 'text-green-500' : 'text-white'}`}>{progress} / {total}</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-700 ${isComplete ? 'bg-green-500' : 'bg-[#B620C4]'}`} 
                style={{ width: `${percentage}%` }} 
              />
            </div>
          </div>
          
          {!isComplete && link && (
            <Link 
              href={link} 
              className="flex items-center justify-center gap-2 w-full py-3 bg-[#B620C4] hover:bg-[#961ba3] text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-[#B620C4]/10"
              onClick={(e) => e.stopPropagation()} 
            >
              Start Mission <ExternalLink size={14} />
            </Link>
          )}

          {isComplete && (
             <div className="flex items-center justify-center gap-2 py-2 bg-green-500/10 rounded-xl text-green-500 text-[10px] font-black uppercase tracking-widest border border-green-500/20">
               <CheckCircle2 size={14} /> Mission Completed
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailBox({ icon, title, cost, desc }: any) {
  return (
    <div className="group cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="font-bold text-[11px] uppercase tracking-tight group-hover:text-[#B620C4] transition-colors">{title}</h4>
        </div>
        <span className="text-[10px] font-black text-[#B620C4] bg-[#B620C4]/10 px-2 py-0.5 rounded-full">{cost} KP</span>
      </div>
      <p className="text-[10px] text-gray-500 leading-snug group-hover:text-gray-400 transition-colors">{desc}</p>
      <div className="mt-3 flex items-center gap-1 text-[9px] font-black uppercase text-gray-600 group-hover:text-white transition-all">
        Activate <ArrowRight size={10} />
      </div>
      <div className="h-[1px] w-full bg-white/5 mt-4 group-last:hidden" />
    </div>
  );
}