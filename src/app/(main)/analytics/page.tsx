'use client'
import React, { useState, useEffect, useRef } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { 
  FileText, MessageCircle, ShieldCheck, AlertTriangle, 
  ChevronDown, Calendar, ArrowUpRight, BarChart2, EyeOff, X  
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Legend, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis } from 'recharts';
import { useRouter } from 'next/navigation';

const CustomBarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload?.length) {
    const category = payload[0].payload.category;
    const isNeutral = category === 'Neutral';

    return (
      <div className="bg-[#1a1a1a] border border-gray-700 p-4 rounded-2xl shadow-2xl">
        <p className="text-sm font-bold text-white mb-2">
          {category}
        </p>
        <div className="space-y-1">
          <p className={`text-[11px] font-bold ${isNeutral ? 'text-[#10b981]' : 'text-[#B620C4]'}`}>
            {category} Comments : {payload[0].value}
          </p>
        </div>
      </div>
    );
  }
  return null;
};

const CustomRadarTooltip = ({ active, payload, activeTab }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1a1a] border border-gray-700 p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
          {payload[0].payload.subject}
        </p>
        <p className="text-sm font-black text-white">
          Count: <span className={activeTab === 'victim' ? 'text-blue-400' : 'text-[#B620C4]'}>
            {payload[0].value}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

const getReflectionAdvice = (score: number) => {
  if (score > 0.7) return "KindNet AI suggests a temporary break. High toxicity in your comments can lead to account suspension. Reflect on the impact of your words before posting.";
  if (score > 0.4) return "Your recent interactions have been flagged as aggressive. Try to express your opinions without using insults or exclusion. Kindness is a choice.";
  return "You are doing great! Your interactions are mostly safe. Keep fostering a positive environment in the community.";
};

export default function ReimaginedAnalyticsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('victim');
  const [isMounted, setIsMounted] = useState(false);
  const [timeframe, setTimeframe] = useState('ALL');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const [focusedLine, setFocusedLine] = useState<any>('none');
  const [BehaviorMessage, setBehaviorMessage] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const [stats, setStats] = useState({
    posts: 0,
    comments: 0,
    safePercent: 0,
    toxicCount: 0,
    safeCount: 0,
    supportive: 0,
    constructive: 0,
    lineChartData: [],
    barChartData: [],
    bullyScore: 0,
    victimScore: 0,
    bullyRadar: [],
    victimRadar: [],
    bullyPosts: [], // Add this
    victimPosts: [],  // Add this
    bullyPostsCount: 0,
    victimToxicCount: 0,        // Add this
    victimTotalInteractions: 0, // Add this
    bullyToxicCount: 0,         // Add this
    bullyTotalInteractions: 0,  // Add this
    bullyPostsFull: [], // New
    victimPostsFull: [], // New
    //Top list Bully/Victim
    bullyUsers: [],
    victimUsers: [],
    //Differenciate between Victim/Bully line chart
    victimLineData: [],
    bullyLineData: [],
    victimBarData: [],
    bullyBarData: [],
  });

  // 2. THE MEMORY LOGIC (Single Effect)
  useEffect(() => {
    const savedTab = localStorage.getItem('kindnet_analytics_tab');
    const referrer = document.referrer;
    const resetPages = ['/feeds', '/profile', '/friends', '/kindness'];
    const shouldReset = resetPages.some(page => referrer.endsWith(page));

    if (shouldReset) {
      setActiveTab('victim');
      localStorage.setItem('kindnet_analytics_tab', 'victim');
    } else if (savedTab) {
      setActiveTab(savedTab);
    }
    
    setIsMounted(true);
  }, []);

  // 3. PERSISTENCE LOGIC (Save every time tab changes)
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('kindnet_analytics_tab', activeTab);
    }
  }, [activeTab, isMounted]);

  // 4. BEHAVIOR MESSAGE LOGIC
  useEffect(() => {
    if (!isMounted) return;
    const messages = activeTab === 'victim' ? BEHAVIORAL_ADVICE.victim : BEHAVIORAL_ADVICE.bully;
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    setBehaviorMessage(randomMessage);
  }, [activeTab, timeframe, isMounted]);

  // 1. Data Fetching Effect
  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch(`/api/analytics?period=${timeframe}`);
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error("API returned an error:", res.status, errorText);
          return;
        }

        const data = await res.json();
        if (!data.error) {
          setStats({
            ...data,
            // Do the same for the bars
            victimBarData: data.barChartData || [],
            bullyBarData: data.barChartData || [],
            // Ensure these are also mapped from your new API helper
            bullyUsers: data.bullyUsers || [],
            victimUsers: data.victimUsers || [],
          });
        }
      } catch (err) {
        console.error("Failed to parse JSON or network error:", err);
      }
    }
    loadStats();
  }, [timeframe]);

  // 2. Click Outside Effect to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close timeframe dropdown
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      // NEW: Close drawer if open and click is outside the drawer element
      if (isDrawerOpen && drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        setIsDrawerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDrawerOpen]);

  // --- DYNAMIC NEEDLE LOGIC ---
  // We map the 0.0 - 1.0 ratio to -90deg (Safe) to +90deg (Toxic)
  const currentScore = activeTab === 'victim' ? stats.victimScore : stats.bullyScore;
  const currentPosts = (activeTab === 'victim' ? stats.victimPosts : stats.bullyPosts) || [];
  const currentRadar = activeTab === 'victim' ? stats.victimRadar : stats.bullyRadar;

  const scoreToRotate = (score: number) => {
    const normalized = Math.min(Math.max(score, 0), 1);
    return (normalized * 180) - 90;
  };
  const needleRotation = scoreToRotate(currentScore);

  // Dynamic Text for the Gauge
  const getStatusText = () => {
    if (currentScore < 0.1) return { label: 'Healthy', color: 'text-green-400', desc: activeTab === 'victim' ? "Incoming toxicity is negligible." : "Your interactions are exemplary." };
    if (currentScore < 0.3) return { label: 'Low', color: 'text-teal-400', desc: activeTab === 'victim' ? "Occasional negative comments detected." : "Occasional flagged comments." };
    if (currentScore < 0.6) return { label: 'Medium', color: 'text-yellow-500', desc: activeTab === 'victim' ? "You are receiving significant bullying." : "You have frequent flagged interactions." };
    return { label: 'High', color: 'text-red-500', desc: activeTab === 'victim' ? "Urgent: High volume of attacks detected." : "Alert: Aggressive behavior detected." };
  };
  const status = getStatusText();

  // 3. Dynamic Labels Helper
  // Update helper to handle the 'ALL' case for chart labels
  const getAxisLabel = () => {
    if (timeframe === '7D') return 'Day (Prev Week)';
    if (timeframe === '1M') return 'Week (Prev Month)';
    if (timeframe === '1Y') return 'Month';
    return 'Day (Current)'; // Current Time view
  };

  const CustomXAxisTick = ({ x, y, payload }: any) => {
  if (!payload || !payload.value) return null;

  // Handles "Sat 02 May", "01 Apr", or "May 2026"
  const parts = payload.value.split(' ');

  // CASE 1: Weekly labels ("Sat 02 May")
  if (parts.length >= 3) {
    return (
      <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={12} textAnchor="middle" fill="#4b5563" fontSize={10} fontWeight="bold">
          <tspan x="0" dy="1.2em">{parts[0]}</tspan>
          <tspan x="0" dy="1.2em" fill="#9ca3af" fontSize={9} fontWeight="normal">
            {parts[1]} {parts[2]}
          </tspan>
        </text>
      </g>
    );
  }

  // CASE 2: Monthly labels ("01 Apr") OR Yearly labels ("May 2026")
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={12} textAnchor="middle" fill="#4b5563" fontSize={10} fontWeight="bold">
        <tspan x="0" dy="1.2em">{parts[0]}</tspan>
        {parts[1] && (
          <tspan x="0" dy="1.2em" fill="#9ca3af" fontSize={9} fontWeight="normal">
            {parts[1]}
          </tspan>
        )}
      </text>
    </g>
  );
};

const getDateRangeLabel = () => {
  // 1. Grab the active array matching your chart's data source
  const activeData = activeTab === 'victim' ? stats.victimLineData : stats.bullyLineData;
  
  if (!activeData || activeData.length === 0) return '---';
  
  const firstEntry = activeData[0] as any;
  const lastEntry = activeData[activeData.length - 1] as any;
  
  if (timeframe === '1Y') {
      return `${firstEntry.date} - ${lastEntry.date}`;
  }

  const formatLabel = (dateStr: string) => {
      const parts = dateStr.split(' ');
      // If it starts with a weekday text string, strip it for cleaner display
      if (isNaN(Number(parts[0])) && parts.length === 3) {
          return parts.slice(1).join(' ');
      }
      return dateStr;
  };

  return `${formatLabel(firstEntry.date)} - ${formatLabel(lastEntry.date)}`;
};

const kpiData = {
  victim: [
    { 
      label: "My Posts", 
      value: stats.posts, // Your posts receiving comments
      icon: <FileText size={18} className="text-blue-400" /> 
    },
    { 
      label: "Comments Received", 
      value: stats.victimTotalInteractions, // Others' comments on your posts
      icon: <MessageCircle size={18} className="text-teal-400" /> 
    },
    { 
      label: "Safe Comments", 
      value: stats.victimTotalInteractions - stats.victimToxicCount, 
      icon: <ShieldCheck size={18} className="text-green-400" /> 
    },
    { 
      label: "Toxic Comments", 
      value: stats.victimToxicCount, 
      icon: <AlertTriangle size={18} className="text-[#B620C4]" /> 
    },
  ],
  bully: [
    { 
      label: "Posts Commented", 
      value: stats.bullyPostsCount || 0, // Number of others' posts you commented on
      icon: <BarChart2 size={18} className="text-blue-400" /> 
    },
    { 
      label: "Comments Written", 
      value: stats.bullyTotalInteractions, // Your comments on others' posts
      icon: <MessageCircle size={18} className="text-teal-400" /> 
    },
    { 
      label: "Detected Safe Comments", 
      value: stats.bullyTotalInteractions - stats.bullyToxicCount, 
      icon: <ShieldCheck size={18} className="text-green-400" /> 
    },
    { 
      label: "Detected Toxic Comments", 
      value: stats.bullyToxicCount, 
      icon: <AlertTriangle size={18} className="text-[#B620C4]" /> 
    },
  ]
};

// Select the data based on activeTab (victim or bully)
const currentKPIs = kpiData[activeTab as 'victim' | 'bully'];

// --- HELPER FUNCTIONS FOR DYNAMIC REORDERING ---
  const renderSafeLine = (isDimmed: boolean) => (
    <Area
      key="safe-area"
      type="monotone"
      dataKey="safe"
      stroke="#10b981"
      fill="url(#colorSafe)"
      strokeWidth={focusedLine === 'safe' ? 5 : 3}
      strokeOpacity={isDimmed ? 0.2 : 1}
      fillOpacity={isDimmed ? 0.05 : 0.4}
      dot={{ 
        r: 3, 
        fill: '#10b981', 
        strokeWidth: 0, 
        opacity: isDimmed ? 0.2 : 1 
      }}
      activeDot={{ r: 5, strokeWidth: 0 }}
      name="Safe Comments"
      isAnimationActive={false}
    />
  );

  const renderToxicLine = (isDimmed: boolean) => (
    <Area
      key="toxic-area"
      type="monotone"
      dataKey="toxic"
      stroke={activeTab === 'victim' ? '#3b82f6' : '#B620C4'}
      fill="url(#colorToxic)"
      strokeWidth={focusedLine === 'toxic' ? 5 : 3}
      strokeOpacity={isDimmed ? 0.2 : 1}
      fillOpacity={isDimmed ? 0.05 : 0.4}
      dot={{ 
        r: 3, 
        fill: activeTab === 'victim' ? '#3b82f6' : '#B620C4', 
        strokeWidth: 0, 
        opacity: isDimmed ? 0.2 : 1 
      }}
      activeDot={{ r: 5, strokeWidth: 0 }}
      name="Cyberbullying Comments"
      isAnimationActive={false}
    />
  );

  const BEHAVIORAL_ADVICE = {
  victim: [
    "Look, you don't have to deal with toxic vibes. Muting these agitators is a quick way to keep your feed clean.",
    "Don't let them get to you. High-volume attacks usually say more about the sender than you.",
    "Protect your peace. KindNet suggests taking a break from the comment section of these targeted posts.",
    "Your mental health comes first. Feel free to block any accounts that make you feel unsafe.",
    "Don't waste your energy on the noise. Muting is a superpower—use it to keep your peace.",
    "If the comment section is getting heavy, it's totally okay to just 'Disable the comment section' and go touch some grass.",
    "You don't owe anyone a response. If they're being toxic, silence is actually the ultimate power move.",
    "Friendly reminder: You're doing great. Don't let a few random comments mess with your day.",
    "Sometimes people just want a reaction. Don't give them the satisfaction—mute and move on.",
    "Your feed, your rules. If someone's ruining the vibe, hit that block button without a second thought.",
    "Take a breather. No post is worth your mental battery. We're here to help keep things chill."
  ],
  bully: [
    "Quick gut check: Would you actually say this to them in person? Sometimes the screen makes us braver than we should be.",
    "Just a heads-up: One chill comment can keep the vibe positive, but one roast can totally kill it. Choose the vibe.",
    "KindNet noticed things are getting a bit spicy. You can totally disagree without being a jerk—keep that Reliable Peer status up!",
    "Things look a little heated. Maybe grab a water or chill for 5 minutes before hitting send? Logic > Emotions.",
    "Keep it inclusive! The community is better when everyone feels welcome. Try to share your take without putting others down.",
    "Just remember: what feels like a 'joke' to you might actually sting for someone else. Check your aim before you fire.",
    "Digital integrity is simple: Just be the same decent human online that you are in the real world."
  ]
};

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-x-hidden">
      
      {/* --- AMBIENT BACKGROUND ORBS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-40%] left-[-10%] w-[600px] h-[600px] bg-[#B620C4] opacity-[0.5] blur-[120px] rounded-full" />
        <div className="absolute bottom-[-40%] right-[-10%] w-[500px] h-[500px] bg-purple-900 opacity-[0.5] blur-[100px] rounded-full" />
      </div>

      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div 
          className="fixed inset-0  transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* RIGHT SIDE DRAWER */}
      <div 
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-[#0a0a0a] border-l border-gray-800 z-[70] shadow-2xl transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight">
                {activeTab === 'victim' ? 'Harassment List' : 'Bullying List'}
              </h2>
              <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mt-1">Click to view detailed comment analysis</p>
            </div>
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 no-scrollbar">
            {(activeTab === 'victim' ? stats.victimPostsFull : stats.bullyPostsFull).map((post: any, i: number) => (
              <button 
                key={post.id || i}
                onClick={() => router.push(`/post/${post.id}?type=${activeTab}`)}
                className="w-full text-left p-4 bg-[#121212]/80 border border-gray-800 rounded-2xl flex items-center justify-between hover:bg-[#181818] transition-all group"
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-12 h-12 rounded-xl bg-zinc-800 shrink-0 overflow-hidden border border-white/5">
                    {post.image_url ? (
                      <img src={post.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600"><FileText size={18}/></div>
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Targeted Post</span>
                      <ArrowUpRight size={10} className="text-gray-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-xs font-bold text-gray-200 truncate pr-2">{post.title || "Untitled Discussion"}</p>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  <span 
                    className={`text-[10px] font-black px-2 py-0.5 rounded-md transition-colors ${
                      activeTab === 'victim' 
                        ? 'bg-blue-500/10 text-blue-400' 
                        : 'bg-[#B620C4]/10 text-[#B620C4]/90'
                    }`}
                  >
                    {post.count} FLAGS
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Navbar />

        <div className="max-w-[1400px] mx-auto pt-24 pb-10 px-4 flex flex-row justify-center gap-8">
          
          {/* LEFT COLUMN: MINI PROFILE & QUICK SCORE */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 space-y-4">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
                <div className="w-15 h-15 rounded-full mx-auto bg-gradient-to-tr from-[#B620C4] to-blue-500 p-1 mb-4">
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
            </div>
            
              {/* --- SIDEBAR: USERS & ADVICE --- */}
              <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-5 mt-4">
                <div className="mb-5 flex justify-between items-center">
                   <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
                    {activeTab === 'victim' ? 'Top Agitators' : 'Affected Peers'}
                  </h3>
                  <span className="text-[9px] text-zinc-600 font-bold bg-white/5 px-1.5 py-0.5 rounded">
                    {activeTab === 'victim' ? stats.victimUsers?.length : stats.bullyUsers?.length} TOTAL
                  </span>
                </div>

                {/* 1. THE USER LIST */}
                <div className="space-y-1 mb-3">
                  {((activeTab === 'victim' ? stats.victimUsers : stats.bullyUsers) || []).length > 0 ? (
                    (activeTab === 'victim' ? stats.victimUsers : stats.bullyUsers).map((u: any, index: number) => (
                      <div key={u.id} className="flex items-center justify-between group p-2 -mx-2 rounded-xl hover:bg-white/[0.03] transition-all">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-4 shrink-0 text-center">
                            <span className={`text-[10px] font-black ${index === 0 ? 'text-yellow-500' : 'text-zinc-600'}`}>
                              {index + 1}
                            </span>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-zinc-800 overflow-hidden border border-white/5 shrink-0 relative">
                            {u.avatar ? (
                              <img src={u.avatar} className="w-full h-full object-cover" alt="avatar" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-zinc-500 bg-zinc-900 uppercase">
                                {u.tag ? u.tag.substring(0, 2) : '??'}
                              </div>
                            )}
                            <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#121212] rounded-full ${activeTab === 'victim' ? 'bg-red-500' : 'bg-purple-500'}`} />
                          </div>
                          <div className="truncate">
                            <p className="text-xs font-bold text-gray-200 truncate group-hover:text-white">@{u.tag || 'User'}</p>
                            <p className={`text-[9px] font-black uppercase tabular-nums tracking-wider ${activeTab === 'victim' ? 'text-red-500/80' : 'text-purple-400/80'}`}>
                              {activeTab === 'victim' ? `Bully you ${u.toxicCount} Times` : `Bullied ${u.toxicCount} times`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all">
                          {activeTab === 'victim' ? (
                            <button className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg"><X size={14} /></button>
                          ) : (
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-500/50" />
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-zinc-600 italic py-4 text-center">No data detected.</p>
                  )}
                </div>

                {/* 2. THE BEHAVIOR ADVICE */}
                <div className={`p-4 rounded-xl border transition-all duration-500 ${
                  activeTab === 'victim' 
                    ? 'bg-blue-500/[0.03] border-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.01)]' 
                    : 'bg-purple-500/[0.03] border-purple-500/10 shadow-[0_0_15px_rgba(182,32,196,0.01)]'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck size={12} className={activeTab === 'victim' ? 'text-white' : 'text-purple-400'} />
                    <h4 className="text-[9.5px] font-black uppercase tracking-widest text-white">Behavioral Guidance</h4>
                  </div>
                  
                  <p className="text-[11px] text-gray-400 leading-relaxed italic animate-in fade-in slide-in-from-bottom-1 duration-700">
                    {BehaviorMessage}
                  </p>
                </div>
              </section>

              {/* 4. INTERACTION STATISTICS */}
              <section className="bg-[#121212]/80 mt-4 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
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

            {/* <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5 mt-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Sentiment Alerts</h4>
                <div className="space-y-4">
                  // Danger Alert appears only if toxicCount is high 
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
            </div> */}

            {/* <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4 mt-4">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3">Quick Actions</h4>
                <button className="w-full flex items-center justify-between p-2 hover:bg-white/5 rounded-lg text-xs transition-colors">
                  Generate Report <ArrowUpRight size={14} className="text-[#B620C4]"/>
                </button>
              </div> */}
          </aside>

          {/* MIDDLE COLUMN: ANALYTICS CARDS & CHARTS */}
          <main className="w-full max-w-[650px] space-y-4">

            <div className="flex justify-between items-end mb-4">
              <div>
                {/* Dynamic Title based on activeTab */}
                <h1 className="text-2xl font-black capitalize">
                  {activeTab} Tendency Analysis
                </h1>
                {/* Dynamic Sub-heading for more context */}
                <p className="text-gray-500 text-sm">
                  {activeTab === 'victim' 
                    ? "Analyzing incoming comments and harassment on your posts."
                    : "Analyzing your comment behavioral patterns on other's content."
                  }
                </p>
              </div>

              {/* PILL TAB SWITCHER (Now with memory-safe logic) */}
              <div className="flex p-1 bg-[#121212]/80 backdrop-blur-md rounded-xl border border-white/5 shadow-xl">
                <button
                  onClick={() => setActiveTab('victim')}
                  className={`px-6 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
                    activeTab === 'victim' 
                      ? 'bg-[#B620C4] text-white shadow-lg shadow-[#B620C4]/20' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Victim
                </button>
                
                <button
                  onClick={() => setActiveTab('bully')}
                  className={`px-6 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
                    activeTab === 'bully' 
                      ? 'bg-[#B620C4] text-white shadow-lg shadow-[#B620C4]/20' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Bully
                </button>
              </div>
            </div>

              {/* --- MASTER FILTER DROPDOWN --- */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#121212] border border-gray-800 rounded-xl text-[11px] font-bold hover:border-purple-500/50 transition-all min-w-[145px]"
                >
                  <Calendar size={14} className="text-purple-400 shrink-0" />
                  <span className="flex-1 text-left">
                    {timeframe === '7D' ? 'Last Week' : 
                    timeframe === '1M' ? 'Last Month' : 
                    timeframe === '1Y' ? 'Last Year' : 'Current Week'}
                  </span>
                  <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <div className="absolute right-0 mt-2 w-full bg-[#121212] border border-gray-800 rounded-xl overflow-hidden shadow-2xl z-50">
                    {[
                      { id: 'Current', label: 'Current Week' },
                      { id: '7D', label: 'Last Week' },
                      { id: '1M', label: 'Last Month' },
                      { id: '1Y', label: 'Last Year' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => { setTimeframe(item.id); setIsOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-[11px] font-bold transition-colors hover:bg-white/5 
                          ${timeframe === item.id ? 'text-purple-400 bg-purple-500/5' : 'text-gray-400'}`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

            {/* 3. STAT GRID - Dynamically changes based on Victim/Bully Tab */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentKPIs.map((kpi, index) => (
                <StatCard 
                  key={index}
                  icon={kpi.icon} 
                  label={kpi.label} 
                  value={kpi.value.toString()} 
                />
              ))}
            </div>

            {/* --- ANALYTICS - VICTIM & BULLY --- */}
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
              
              {/* 1. THE SPEEDOMETER SECTION */}
              <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row items-center gap-8 lg:pl-5 transition-all duration-300">
                  <div className="relative w-48 h-24 shrink-0">
                    <div className="relative w-48 h-24 overflow-hidden">
                      <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-green-500" />
                      <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-transparent border-l-yellow-500 border-t-yellow-500 rotate-[20deg]" style={{ clipPath: 'polygon(0% 0, 100% 0, 100% 50%, 30% 50%)' }} />
                      <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-transparent border-l-red-500 border-t-red-500 rotate-[45deg]" style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 50%, 60% 50%)' }} />
                      <div className="absolute bottom-0 left-1/2 w-0.5 h-16 bg-white origin-bottom -translate-x-1/2 rounded-full transition-transform duration-1000" style={{ transform: `translateX(-50%) rotate(${needleRotation}deg)` }} />
                      <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full z-20 border-2 border-gray-900" />
                    </div>
                    <div className="absolute bottom-[-2px] -left-5 text-sm font-black text-gray-500 opacity-60">0</div>
                    <div className="absolute bottom-[-2px] -right-5 text-sm font-black text-gray-500 opacity-60">1</div>
                  </div>

                  <div className="flex-1 text-center md:text-left space-y-2">
                    <h3 className="text-2xl font-black uppercase tracking-tight">
                      Score: <span className={status.color}>{currentScore.toFixed(2)}</span>
                    </h3>
                    
                    <p className="text-[11px] text-gray-300 font-medium leading-relaxed max-w-sm mx-auto md:mx-0">
                      {activeTab === 'victim' 
                        ? `Found ${stats.victimToxicCount} cyberbullying comments across ${stats.victimTotalInteractions} interactions on your posts.`
                        : `You have published ${stats.bullyToxicCount} cyberbullying comments out of your ${stats.bullyTotalInteractions} total interactions on others' posts.`
                      }
                    </p>
                    
                    <p className="text-[10px] text-gray-500 italic">
                      {status.desc}
                    </p>
                  </div>
                </div>
              </section>

              {/* CHART 1: INTERACTIVE LINE CHART */}
                <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
                <div className="mb-1">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-gray-300">
                    {activeTab === 'victim' ? 'Incoming' : 'Outgoing'} Safe and Cyberbullying Comments
                  </h3>
                  <p className="text-[10px] text-gray-500 font-medium mt-1">
                    {timeframe === '7D' ? 'Last Week' : 
                    timeframe === '1M' ? 'Last Month' : 
                    timeframe === '1Y' ? 'Last Year' : 'Current Week'}: {getDateRangeLabel()}
                  </p>
                </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart 
                        data={activeTab === 'victim' ? stats.victimLineData : stats.bullyLineData} 
                        margin={{ left: -30, right: 10 }}
                      >
                        <defs>
                          <linearGradient id="colorToxic" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={activeTab === 'victim' ? '#3b82f6' : '#B620C4'} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={activeTab === 'victim' ? '#3b82f6' : '#B620C4'} stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorSafe" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" strokeOpacity={0.1} vertical={false} />
                        
                        <XAxis 
                          dataKey="date" 
                          tick={<CustomXAxisTick />} 
                          interval={timeframe === '1M' ? 4 : timeframe === '1Y' ? 0 : 0}
                          height={60}
                          axisLine={false} 
                          tickLine={false}
                        />
                        
                        <YAxis 
                          stroke="#4b5563" 
                          fontSize={10} 
                          axisLine={false} 
                          tickLine={false} 
                          allowDecimals={false} 
                        />
                        
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #374151', borderRadius: '12px' }} 
                          itemStyle={{ fontSize: '10px' }}
                        />

                        <Legend 
                          verticalAlign="top" 
                          align="right" 
                          height={36} 
                          iconType="circle"
                          onClick={(e) => {
                            if (e.dataKey === 'safe' || e.dataKey === 'Safe Comments') {
                              setFocusedLine((prev: any) => prev === 'safe' ? 'none' : 'safe');
                            } else if (e.dataKey === 'toxic' || e.dataKey === 'Cyberbullying Comments') {
                              setFocusedLine((prev: any) => prev === 'toxic' ? 'none' : 'toxic');
                            }
                          }}
                          style={{ cursor: 'pointer' }}
                          formatter={(value, entry) => {
                            const isCurrentFocused = focusedLine === 'none' || 
                              (focusedLine === 'safe' && (entry.dataKey === 'safe' || value === 'Safe Comments')) || 
                              (focusedLine === 'toxic' && (entry.dataKey === 'toxic' || value === 'Cyberbullying Comments'));
                            
                            return (
                              <span style={{ 
                                fontSize: '10px', 
                                fontWeight: 'bold', 
                                color: isCurrentFocused ? '#9ca3af' : '#4b5563',
                                textDecoration: focusedLine !== 'none' && isCurrentFocused ? 'underline' : 'none'
                              }} className="uppercase tracking-wider select-none">
                                {value}
                              </span>
                            );
                          }}
                        />

                        {/* ========================================================= */}
                        {/* CYBERBULLYING LINE                                        */}
                        {/* ========================================================= */}
                        <Area 
                          key={`toxic-${focusedLine}`} /* THIS SECRET KEY FORCES THE SWEEPING ANIMATION! */
                          type="monotone" 
                          dataKey="toxic" 
                          stroke={activeTab === 'victim' ? '#3b82f6' : '#B620C4'} 
                          fill="url(#colorToxic)" 
                          strokeWidth={focusedLine === 'toxic' ? 5 : 3} 
                          strokeOpacity={focusedLine === 'safe' ? 0.15 : 1}
                          fillOpacity={focusedLine === 'safe' ? 0.05 : 0.4}
                          name="Cyberbullying Comments"
                          dot={{ 
                            r: focusedLine === 'toxic' ? 5 : 3, 
                            fill: activeTab === 'victim' ? '#3b82f6' : '#B620C4', 
                            strokeWidth: 0, 
                            opacity: focusedLine === 'safe' ? 0.15 : 1 
                          }}
                          activeDot={{ r: 6, strokeWidth: 2, stroke: '#ffffff' }} /* BIGGER HOVER DOT HERE */
                          isAnimationActive={true}
                          animationDuration={1200}
                        />

                        {/* ========================================================= */}
                        {/* SAFE COMMENTS LINE                                        */}
                        {/* ========================================================= */}
                        <Area 
                          key={`safe-${focusedLine}`} /* THIS SECRET KEY FORCES THE SWEEPING ANIMATION! */
                          type="monotone" 
                          dataKey="safe" 
                          stroke="#10b981" 
                          fill="url(#colorSafe)" 
                          strokeWidth={focusedLine === 'safe' ? 5 : 3} 
                          strokeOpacity={focusedLine === 'toxic' ? 0.15 : 1}
                          fillOpacity={focusedLine === 'toxic' ? 0.05 : 0.4}
                          name="Safe Comments" 
                          dot={{ 
                            r: focusedLine === 'safe' ? 5 : 0, 
                            fill: '#10b981', 
                            strokeWidth: 0, 
                            opacity: focusedLine === 'toxic' ? 0.15 : 1 
                          }}
                          activeDot={{ r: 6, strokeWidth: 2, stroke: '#ffffff' }} /* BIGGER HOVER DOT HERE */
                          isAnimationActive={true}
                          animationDuration={1200}
                        />

                      </AreaChart>

                      
                    </ResponsiveContainer>
                  </div>
                </section>

                {/* CHART 2: BAR CHART */}
                <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
                  <div className="mb-1">
                    <h3 className="text-sm font-bold text-gray-300">
                      Comments by Cyberbullying Category
                    </h3>
                    <p className="text-[10px] text-gray-500 font-medium mt-1">
                      {timeframe === '7D' ? 'Last Week' : 
                      timeframe === '1M' ? 'Last Month' : 
                      timeframe === '1Y' ? 'Last Year' : 'Current Week'}: {getDateRangeLabel()}
                    </p>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.barChartData} margin={{ top: 20, right: 20, bottom: 10, left: -30 }}>
                        <defs>
                          {/* TOXIC */}
                          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#D436EF" />
                            <stop offset="100%" stopColor="#B620C4" />
                          </linearGradient>
                          {/* NEUTRAL */}
                          <linearGradient id="neutralGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="100%" stopColor="#10b981" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" strokeOpacity={0.1} vertical={false} />
                        <XAxis 
                          dataKey="category" 
                          fontSize={10} 
                          axisLine={false}
                          tickLine={false}
                          // label={{ value: 'Category Type', position: 'insideBottom', offset: -10, fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                        />
                        <YAxis stroke="#4b5563" fontSize={10} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip 
                          cursor={{ fill: 'rgba(255,255,255,0.03)' }} 
                          content={<CustomBarTooltip />} 
                        />
                        <Bar dataKey="count" barSize={28} radius={[4, 4, 0, 0]}>
                          {stats.barChartData.map((entry: any, index: number) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.category === 'Neutral' ? 'url(#neutralGrad)' : 'url(#barGrad)'} 
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                 {/* --- NEW SECTION: SOCIAL IMPACT ANALYSIS --- */}
                {/* <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
                      {activeTab === 'victim' ? 'Top Agitators' : 'Most Targeted Peers'}
                    </h3>
                    <span className="text-[10px] text-gray-500 font-black">AI-SORTED BY SEVERITY</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     LEFT SIDE: THE LIST 
                    <div className="space-y-3">
                      {(activeTab === 'victim' ? stats.victimUsers : stats.bullyUsers).map((u: any) => (
                        <div key={u.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden border border-white/10 shrink-0">
                              {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">@</div>}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-200">@{u.tag}</p>
                              <p className="text-[9px] text-red-500 font-black uppercase">{u.toxicCount} Flagged Events</p>
                            </div>
                          </div>
                          
                            ACTIONS FOR VICTIM VIEW 
                          {activeTab === 'victim' ? (
                            <div className="flex gap-2">
                              <button className="p-1.5 hover:bg-red-500/10 text-gray-500 hover:text-red-500 rounded-md transition-colors" title="Block User">
                                <X size={14} />
                              </button>
                              <button className="p-1.5 hover:bg-blue-500/10 text-gray-500 hover:text-blue-400 rounded-md transition-colors" title="Mute Notifications">
                                <EyeOff size={14} />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[8px] font-black text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded uppercase">Your Target</span>
                          )}
                        </div>
                      ))}
                    </div>

                      RIGHT SIDE: REFLECTION & ADVICE 
                    <div className={`p-4 rounded-xl border flex flex-col justify-center ${activeTab === 'victim' ? 'bg-blue-500/5 border-blue-500/20' : 'bg-[#B620C4]/5 border-[#B620C4]/20'}`}>
                      <h4 className="text-xs font-black uppercase mb-2 flex items-center gap-2">
                        <ShieldCheck size={14} /> Behavioral Guidance
                      </h4>
                      <p className="text-[11px] text-gray-400 leading-relaxed italic">
                        {activeTab === 'victim' 
                          ? "You don't have to tolerate harassment. Consider using the 'Mute' feature to temporarily hide comments from these individuals without escalating the conflict."
                          : getReflectionAdvice(currentScore)
                        }
                      </p>
                    </div>
                  </div>
                </section> */}
            </div>
          </main>

          {/* RIGHT COLUMN: RECENT ALERTS / LOGS */}
          <aside className="hidden xl:block w-[300px] shrink-0">

             {/* RIGHT CHART 1 - DYNAMIC RADAR CHART */}
                <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-5">
                  <div className="flex justify-between items-center ">
                    <h3 className="text-sm font-bold   text-white">
                      {activeTab === 'victim' ? 'Attack Types' : 'Aggression Types'}
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${activeTab === 'victim' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                      {activeTab === 'victim' ? 'INCOMING' : 'OUTGOING'}
                    </span>
                  </div>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={currentRadar}>
                        <PolarGrid stroke="#374151" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 9 }} />
                        
                        {/* ADDED TOOLTIP HERE */}
                        <Tooltip 
                          content={<CustomRadarTooltip activeTab={activeTab} />} 
                          cursor={{ 
                            stroke: activeTab === 'victim' ? '#3b82f6' : '#B620C4', 
                            strokeWidth: 2 
                          }} 
                        />

                        <Radar 
                          name="Score" 
                          dataKey="A" 
                          stroke={activeTab === 'victim' ? '#3b82f6' : '#B620C4'} 
                          fill={activeTab === 'victim' ? '#3b82f6' : '#B620C4'} 
                          fillOpacity={0.5} 
                          dot={{ 
                            r: 3, 
                            fillOpacity: 1,
                            fill: activeTab === 'victim' ? '#3b82f6' : '#B620C4' 
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
                
                {/* RIGHT CHART 2 - DYNAMIC CLICKABLE LIST */}
                <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-5 mt-4">
                  {/* Flex container to push title and button to opposite ends */}
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold">
                      {activeTab === 'victim' ? 'Top 3 Victim Posts' : 'Top 3 Bullying Posts'}
                    </h3>
                    
                    {/* TRIGGER BUTTON FOR DRAWER */}
                    <button 
                      onClick={() => setIsDrawerOpen(true)}
                      className={`text-[9px] font-black uppercase tracking-widest hover:underline transition-colors ${
                        activeTab === 'victim' ? 'text-blue-400' : 'text-[#B620C4]'
                      }`}
                    >
                      View All
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {currentPosts.length > 0 ? (
                      currentPosts.map((post: any, i: number) => (
                        <button 
                          key={post.id || i} 
                          onClick={() => router.push(`/post/${post.id}?type=${activeTab}`)} 
                          className="w-full text-left p-1.5 bg-white/5 rounded-xl border border-white/5 hover:border-[#B620C4]/40 hover:bg-[#B620C4]/5 transition-all group flex justify-between items-center gap-3"
                        >
                          {/* POST THUMBNAIL */}
                          <div className="w-12 h-12 rounded-lg bg-zinc-800 shrink-0 overflow-hidden border border-white/10">
                            {post.image_url ? (
                              <img src={post.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <FileText size={14} className="text-gray-600" />
                              </div>
                            )}
                          </div>

                          {/* POST DETAILS */}
                          <div className="flex flex-col overflow-hidden flex-1">
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest ">
                              {activeTab === 'victim' ? 'Targeted Post' : 'Targeted Post'}
                            </span>
                            <span className="text-xs text-gray-300 truncate pr-4">
                              {post.title || "Untitled Post"}
                            </span>
                          </div>

                          <div className="shrink-0 flex items-center gap-2">
                            <span className={`text-[10px] font-black ${activeTab === 'victim' ? 'text-blue-400' : 'text-[#B620C4]'}`}>
                                {post.count} FLAGS
                            </span>
                            <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500" />
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="py-10 text-center">
                        <p className="text-xs text-gray-600 italic">No data available for this period.</p>
                      </div>
                    )}
                    {/* <p className="text-[9px] text-gray-600 italic mt-4 text-center">
                      Click on a source to review the flagged interactions.
                    </p> */}
                  </div>
                </section>
            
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