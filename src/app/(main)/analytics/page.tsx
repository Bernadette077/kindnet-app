'use client'
import React, { useState, useEffect, useRef } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { 
  FileText, MessageCircle, ShieldCheck, AlertTriangle, 
  ChevronDown, Calendar, ArrowUpRight, BarChart2  
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Radar, RadarChart, 
  PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

export default function ReimaginedAnalyticsPage() {
  const [activeTab, setActiveTab] = useState('victim');

  // 1. ADD THIS: Timeframe State for Filters
  const [timeframe, setTimeframe] = useState('7D');
  
  // 1. New Stats State
  const [stats, setStats] = useState({
    posts: 0,
    comments: 0,
    safePercent: 0,
    toxicCount: 0,
    safeCount: 0,
    supportive: 0,
    constructive: 0,
    lineChartData: [], // <--- Add this
    barChartData: []   // <--- Add this
  });

  // 2. Fetch data from /api/analytics on load
  useEffect(() => {
  async function loadStats() {
    try {
      // We pass the timeframe (7D, 1M, 1Y) as a query parameter
      const res = await fetch(`/api/analytics?period=${timeframe}`);
      const data = await res.json();
      if (!data.error) {
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load dashboard stats", err);
    }
  }
  loadStats();
}, [timeframe]); // The graph now reloads automatically when you click a button

  const CustomXAxisTick = ({ x, y, payload }: any) => {
  if (!payload.value) return null;
  
  // Splits "Mon 27 Apr" into ["Mon", "27 Apr"]
  const parts = payload.value.split(/ (.+)/);
  const day = parts[0];
  const date = parts[1];

  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={12} textAnchor="middle" fill="#4b5563" fontSize={10} fontWeight="bold">
        <tspan x="0" dy="1.2em">{day}</tspan>
        <tspan x="0" dy="1.2em" fill="#374151" fontSize={9}>{date}</tspan>
      </text>
    </g>
  );
};

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10">
        <Navbar />

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: MINI PROFILE & QUICK SCORE */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 space-y-4">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
                <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-tr from-[#B620C4] to-blue-500 p-1 mb-4">
                  <div className="w-full h-full rounded-full bg-[#121212] flex items-center justify-center font-black text-xl">
                    {/* Real Safe Percentage */}
                    {stats.safePercent}%
                  </div>
                </div>
                <h3 className="font-bold text-lg">Safety Rating</h3>
                <p className="text-gray-400 text-xs mb-4">
                    {stats.safePercent > 80 ? 'Excellent Standing' : 'Needs Improvement'}
                </p>
                <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Status</p>
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-[10px] font-bold">RELIABLE PEER</span>
                </div>
              </div>

              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3">Quick Actions</h4>
                <button className="w-full flex items-center justify-between p-2 hover:bg-white/5 rounded-lg text-xs transition-colors">
                  Generate Report <ArrowUpRight size={14} className="text-[#B620C4]"/>
                </button>
              </div>
            </div>
          </aside>

          {/* MIDDLE COLUMN: ANALYTICS CARDS & CHARTS */}
          <main className="w-full max-w-[650px] space-y-6">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h1 className="text-2xl font-black">Bullying Analytics</h1>
                    <p className="text-gray-500 text-sm">Real-time interaction sentiment analysis</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#121212] border border-gray-800 rounded-xl text-[10px] font-bold cursor-pointer">
                    <Calendar size={14} />
                    <span>Last 7 days</span>
                    <ChevronDown size={14} />
                </div>
            </div>

            {/* 3. STAT GRID - Connected to dynamic stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard 
                icon={<FileText size={18} className="text-blue-400" />} 
                label="Total Posts" 
                value={(stats?.posts ?? 0).toString()} 
              />
              <StatCard 
                icon={<MessageCircle size={18} className="text-teal-400" />} 
                label="Total Comments" 
                value={(stats?.comments ?? 0).toString()} 
              />
              <StatCard 
                icon={<ShieldCheck size={18} className="text-green-400" />} 
                label="Safe Comments" 
                value={(stats?.safeCount ?? 0).toString()} 
              />
              <StatCard 
                icon={<AlertTriangle size={18} className="text-[#B620C4]" />} 
                label="Toxic Comments" 
                value={(stats?.toxicCount ?? 0).toString()} 
              />
            </div>

            {/* NEW: GRAPH 1 - Toxic Comment Trend */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-[0_0_20px_rgba(182,32,196,0.05)]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <BarChart2 size={0} className="text-[#B620C4]" /> Toxic Comment Trend
                </h3>
                
                {/* PILL FILTER */}
                <div className="flex bg-black/40 p-1 rounded-full border border-white/5">
                  {['7D', '1M', '1Y'].map((period) => (
                    <button
                      key={period}
                      onClick={() => setTimeframe(period)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                        timeframe === period 
                        ? 'bg-[#B620C4] text-white shadow-lg shadow-purple-500/20' 
                        : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.lineChartData} margin={{ left: -20, right: 10 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B620C4" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#B620C4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    
                    {/* Added Grid */}
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      stroke="#ffffff" 
                      strokeOpacity={0.1} // Increased visibility to 15%
                      vertical={false}     
                    />
                    
                    <XAxis 
                      dataKey="date" 
                      tick={<CustomXAxisTick />} 
                      interval={0}
                      height={60}
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      label={{ value: 'Time', position: 'insideBottom', offset: 0, fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="#4b5563" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      allowDecimals={false}
                      domain={[0, 'auto']} 
                      tickCount={stats.toxicCount < 5 ? stats.toxicCount + 1 : 5}
                      label={{ value: 'Comments', angle: -90, position: 'insideLeft', fill: '#4b5563', fontSize: 10, fontWeight: 'bold', offset: 10 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #374151', borderRadius: '12px' }}
                      itemStyle={{ color: '#B620C4' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#B620C4" 
                      fillOpacity={1} 
                      fill="url(#colorCount)" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#B620C4', strokeWidth: 2, stroke: '#121212' }} // Added dots for better visual
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* NEW: GRAPH 2 - Cyberbullying Comments Category */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-[0_0_20px_rgba(182,32,196,0.05)]">
  <div className="flex justify-between items-center mb-6">
    <h3 className="text-sm font-bold">Cyberbullying Comments Category</h3>
    
    {/* PILL FILTER REPLICATED HERE */}
    <div className="flex bg-black/40 p-1 rounded-full border border-white/5">
      {['7D', '1M', '1Y'].map((period) => (
        <button
          key={period}
          onClick={() => setTimeframe(period)}
          className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
            timeframe === period 
            ? 'bg-[#B620C4] text-white shadow-lg' 
            : 'text-gray-500'
          }`}
        >
          {period}
        </button>
      ))}
    </div>
  </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.barChartData} margin={{ top: 20, right: 20, bottom: 40, left: -20 }}>
                    <defs>
                      <linearGradient id="purpleBarGradientVertical" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D436EF" stopOpacity={1} />
                        <stop offset="100%" stopColor="#B620C4" stopOpacity={0.7} />
                      </linearGradient>
                      <filter id="purpleGlow"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                    </defs>
                    
                  {/* Added Grid */}
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      stroke="#ffffff" 
                      strokeOpacity={0.1} // Increased visibility to 15%
                      vertical={false}     
                    />
                    
                    <XAxis 
                      dataKey="category" 
                      stroke="#9ca3af" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      interval={0}
                      label={{ value: 'Category', position: 'insideBottom', offset: -10, fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="#4b5563" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      allowDecimals={false}
                      label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 10, fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '12px' }} />
                    <Bar dataKey="count" fill="url(#purpleBarGradientVertical)" filter="url(#purpleGlow)" radius={[0, 0, 0, 0]} barSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 4. DISTRIBUTION SECTION - Connected to dynamic calculations */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold mb-6">Interaction Quality</h3>
              <div className="space-y-6">
                <ProgressBar 
                    label="Supportive" 
                    value={stats.comments > 0 ? Math.round((stats.supportive / stats.comments) * 100) : 0} 
                    total={stats.supportive.toString()} 
                    color="bg-green-500" 
                />
                <ProgressBar 
                    label="Constructive" 
                    value={stats.comments > 0 ? Math.round((stats.constructive / stats.comments) * 100) : 0} 
                    total={stats.constructive.toString()} 
                    color="bg-blue-500" 
                />
                <ProgressBar 
                    label="Flagged Content" 
                    value={stats.comments > 0 ? Math.round((stats.toxicCount / stats.comments) * 100) : 0} 
                    total={stats.toxicCount.toString()} 
                    color="bg-[#B620C4]" 
                />
              </div>
            </section>

            {/* TENDENCY SECTION */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
              <div className="flex gap-2 mb-8 bg-black/40 p-1 rounded-xl w-fit border border-white/5">
                <button 
                  onClick={() => setActiveTab('victim')}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'victim' ? 'bg-[#B620C4] text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                >
                  Victim Tendency
                </button>
                <button 
                  onClick={() => setActiveTab('bully')}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'bully' ? 'bg-[#B620C4] text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                >
                  Bully Tendency
                </button>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* SPEEDOMETER GAUGE */}
                <div className="relative w-48 h-24 overflow-hidden">
                  <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-gray-800" />
                  <div 
                    className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-transparent border-l-green-500 border-t-yellow-500 rotate-[45deg]" 
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' }}
                  />
                  {/* Gauge Needle could be dynamic based on toxicCount */}
                  <div 
                    className="absolute bottom-0 left-1/2 w-0.5 h-16 bg-white origin-bottom -translate-x-1/2 rounded-full transition-transform duration-1000" 
                    style={{ transform: `translateX(-50%) rotate(${stats.toxicCount > 10 ? '45deg' : '-50deg'})` }}
                  />
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-lg font-bold">Your Score is <span className={stats.toxicCount < 10 ? "text-green-400" : "text-red-400"}>
                    {stats.toxicCount < 10 ? 'Low' : 'High'}
                  </span></h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-2">
                    {stats.toxicCount < 10 
                      ? "Most interactions on your posts are supportive. Your community health is excellent."
                      : "We've noticed an increase in flagged interactions. Consider reviewing community guidelines."}
                  </p>
                </div>
              </div>
            </section>

            {/* 2-Column Layout for Tendencies */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {/* Bully Tendency Radar */}
  <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-[0_0_20px_rgba(182,32,196,0.05)]">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Bully Tendency</h3>
      <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-1 rounded-md">OUTGOING</span>
    </div>
    <div className="h-[250px] w-full flex items-center justify-center">
       {/* Radar Chart implementation here */}
       <p className="text-xs text-gray-600 italic">Behavioral Pattern Visualizer</p>
    </div>
  </section>

  {/* Victim Tendency Radar */}
  <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-[0_0_20px_rgba(59,130,246,0.05)]">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Victim Tendency</h3>
      <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-1 rounded-md">INCOMING</span>
    </div>
    <div className="h-[250px] w-full flex items-center justify-center">
       <p className="text-xs text-gray-600 italic">Community Impact Visualizer</p>
    </div>
  </section>
</div>

{/* TOP FLAGGED POSTS - Fills the bare horizontal space */}
<section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
  <h3 className="text-sm font-bold mb-4">Toxicity Sources (Top Flagged Posts)</h3>
  <div className="space-y-3">
    {[1, 2, 3].map((item) => (
      <div key={item} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-purple-500/30 transition-colors cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-[10px] font-bold">#{item}</div>
          <span className="text-xs text-gray-300">"Discussion on Campus Rules..."</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-24 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500" style={{ width: '60%' }} />
          </div>
          <span className="text-[10px] font-black text-purple-400">12 Flags</span>
        </div>
      </div>
    ))}
  </div>
</section>
          </main>

          {/* RIGHT COLUMN: RECENT ALERTS / LOGS */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Sentiment Alerts</h4>
                <div className="space-y-4">
                  {/* Danger Alert appears only if toxicCount is high */}
                  {stats.toxicCount > 0 && (
                    <AlertItem 
                        title="High Toxicity Detected" 
                        time="Recent" 
                        desc={`${stats.toxicCount} recent comments were flagged by KindNet AI.`} 
                        type="danger" 
                    />
                  )}
                  <AlertItem 
                    title="Positive Milestone" 
                    time="Yesterday" 
                    desc={`You've maintained a ${stats.safePercent}% safe score!`} 
                    type="success" 
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// Sub-components stay exactly as you had them...
function StatCard({ icon, label, value, textColor }: any) {
  return (
    <div className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 p-5 rounded-2xl flex flex-col justify-between hover:bg-[#181818] transition-all">
      {/* Top Row: Meta information is small and secondary */}
      <div className="flex items-center gap-1 opacity-70 mb-4">
        {React.cloneElement(icon, { size: 12 })}
        <span className="text-[8.5px] font-stretch-semi-expandedbold uppercase tracking-[0.15em]">
          {label}
        </span>
      </div>

      {/* Main Row: The Data is the Hero */}
      <div className="flex items-baseline gap-2">
        <h4 className={`text-4xl font-black tracking-tight ${textColor}`}>
          {value}
        </h4>
        <span className="text-[10px] text-gray-600 font-medium">TOTAL</span>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, total, color }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider">
        <span>{label}</span>
        <span>{total}</span>
      </div>
      <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function AlertItem({ title, time, desc, type }: any) {
  return (
    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
      <div className="flex justify-between items-start mb-1">
        <h5 className={`text-[11px] font-bold ${type === 'danger' ? 'text-[#B620C4]' : 'text-green-400'}`}>{title}</h5>
        <span className="text-[9px] text-gray-600">{time}</span>
      </div>
      <p className="text-[10px] text-gray-400 leading-tight">{desc}</p>
    </div>
  );
}