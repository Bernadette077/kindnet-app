'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import Link from 'next/link'; 
import { useRouter } from 'next/navigation';
import { createClient } from '../../../../utils/supabase/client'; 
import { 
  Heart, Sparkles, ShieldCheck, MessageCircle, RefreshCcw, 
  Info, CheckCircle2, ShieldAlert, ChevronDown,
  ArrowRight, Users, Zap, ExternalLink, PenTool, Trophy
} from 'lucide-react';

export default function ReimaginedKindnessPage() {
  const supabase = createClient();
  const router = useRouter();
  
  // --- STATES ---
  const [days, setDays] = useState([false, false, false, false, false, false, false]);
  const [profile, setProfile] = useState<any>(null);
  const [kindnessData, setKindnessData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'missions' | 'leaderboard'>('missions');
  const [dailyMissions, setDailyMissions] = useState<any[]>([]);

  // --- HELPERS (Translators between Database and UI) ---
  const getProgress = (key: string) => dailyMissions.find(m => m.mission_key === key)?.current_progress || 0;
  const getTarget = (key: string) => dailyMissions.find(m => m.mission_key === key)?.target_goal || 3;
  const getReward = (key: string) => dailyMissions.find(m => m.mission_key === key)?.reward_amount || 1; 

  const checkStatus = (key: string, target: number) => {
    const mission = dailyMissions.find((m: any) => m.mission_key === key);
    if (!mission) return false;
    return mission.is_rewarded || (mission.current_progress >= target);
  };

  // Dummy data for Leaderboard - will be linked to Supabase later
  const friendsLeaderboard = [
    { id: 1, name: "Bernadette Lee", tag: "burney77", kp: 250, isMe: true },
    { id: 2, name: "Angie Lee", tag: "angelwhite", kp: 210, isMe: false },
    { id: 3, name: "Dominic Lim", tag: "pianoboy", kp: 185, isMe: false },
    { id: 4, name: "Daniel Leo", tag: "LionDaniel", kp: 142, isMe: false },
    { id: 5, name: "Sarah Tan", tag: "starry", kp: 90, isMe: false },
  ];

  // Helper to update the 7-box UI state
  const updateVisualBoxes = (streak: number) => {
    const boxesToLight = streak % 7 === 0 && streak > 0 ? 7 : streak % 7;
    setDays(Array(7).fill(false).map((_, i) => i < boxesToLight));
  };

  // --- 2. FETCH THE DATA ---
  useEffect(() => {
    const getInitialData = async () => {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (user) {
        const userId = user.id;
        const today = new Date().toISOString().split('T')[0];

        // Parallel fetch: Adding mission_progress to the list
        const [profResponse, kindResponse, missionResponse] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).single(),
          supabase.from('kindness').select('*').eq('id', userId).single(),
          supabase.from('mission_progress').select('*').eq('user_id', userId).eq('day_date', today)
        ]);

        if (profResponse.data) setProfile(profResponse.data);
        
        // Handle Mission Progress
        if (missionResponse.data) {
          setDailyMissions(missionResponse.data);
        }

        if (kindResponse.data) {
          setKindnessData(kindResponse.data);
          updateVisualBoxes(kindResponse.data.current_streak || 0);
        } else {
          // AUTO-CREATE logic for new users
          const { data: newKData } = await supabase
            .from('kindness')
            .insert([{ id: userId, total_kp: 0, current_streak: 0 }])
            .select().single();
          
          if (newKData) {
            setKindnessData(newKData);
            updateVisualBoxes(0);
          }
        }
      }
      setLoading(false);
    };

    getInitialData();
  }, []);

  // --- 3. CHECK-IN LOGIC (Hard Reset + Bonus) ---
  const handleCheckIn = async () => {
    console.log("Check-in triggered");

    // 1. Get Session directly to ensure we have the ID
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !kindnessData) {
      console.error("Missing Session or Kindness Data", { session, kindnessData });
      return;
    }

    const userId = session.user.id;
    const now = new Date();
    const todayStr = now.toDateString(); 
    
    const lastCheckInDate = kindnessData.last_check_in ? new Date(kindnessData.last_check_in) : null;
    const lastCheckInStr = lastCheckInDate ? lastCheckInDate.toDateString() : null;

    // Hard Calendar Reset Check
    if (todayStr === lastCheckInStr) {
      alert("Already collected today! Come back after midnight.");
      return;
    }

    let newStreak = 1;
    if (lastCheckInDate) {
      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      // If they collected yesterday, streak + 1. Otherwise, reset to 1.
      newStreak = (lastCheckInStr === yesterdayStr) ? (kindnessData.current_streak + 1) : 1;
    }

    const isBonusDay = newStreak % 7 === 0;
    const reward = isBonusDay ? 10 : 1;

    console.log("Updating database for user:", userId, "New Streak:", newStreak);

    const { data, error } = await supabase
      .from('kindness')
      .update({ 
        current_streak: newStreak, 
        total_kp: (kindnessData.total_kp || 0) + reward,
        last_check_in: now.toISOString() 
      })
      .eq('id', userId) // Using userId from session directly
      .select()
      .single();

    if (error) {
      console.error("Database Update Error:", error);
      alert("Error updating streak. Check console.");
    } else {
      console.log("Update Successful:", data);
      setKindnessData(data);
      updateVisualBoxes(newStreak);
      if(isBonusDay) alert("🔥 Amazing! 7-Day Streak Bonus: +10 KP!");
    }
  };

  // Check for button state
  const isTodayDone = kindnessData?.last_check_in && 
  new Date(kindnessData.last_check_in).toDateString() === new Date().toDateString();
  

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

              {/* MISSIONS PROGRESS CARD (LEFT SIDE) */}
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 shadow-2xl space-y-6">
                <div className="text-center">
                  {/* MISSION TITLE (From old code) */}
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white mb-4">
                    Mission Progress
                  </h4>

                  <div className="relative w-20 h-20 mx-auto mb-4">
                    {/* Outer Glow Effect */}
                    <div className="absolute inset-0 rounded-full bg-[#B620C4] opacity-20 blur-md animate-pulse" />
                    
                    {/* Profile Image (New logic) */}
                    <img 
                      src={profile?.avatar_url || "https://wallpaperaccess.com/full/1128330.jpg"} 
                      className="relative w-full h-full rounded-full object-cover border-2 border-[#B620C4] p-1 bg-[#121212]" 
                      alt="Profile" 
                    />
                    
                    {/* Level Badge Overlay */}
                    <div className="absolute -bottom-1 -right-1 bg-[#B620C4] p-1 rounded-full border-2 border-[#121212]">
                      <Sparkles size={12} className="text-white" />
                    </div>
                  </div>

                  {/* USER IDENTITY */}
                  <h3 className="font-bold text-lg leading-tight text-white">
                    {profile?.first_name} {profile?.last_name}
                  </h3>
                  <p className="text-gray-500 text-[10px] italic mt-1 font-medium tracking-wide">
                    Your Kindness Journey
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-gray-500 font-bold uppercase tracking-widest">Completed</span>
                    <span className="text-white font-black">{kindnessData?.missions_completed || 0} Missions</span>
                  </div>
                  {/* Total KP Row */}
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-gray-500 font-bold uppercase tracking-widest">Total Points</span>
                    <span className="text-white font-black">{kindnessData?.total_kp || 0} KP</span>
                  </div>
                  {/* <div className="flex justify-between items-center text-[11px]">
                    <span className="text-gray-500 font-bold uppercase tracking-widest">Global Rank</span>
                    <span className="text-white font-black">#4 (Silver)</span>
                  </div> */}
                </div>

                <button 
                  onClick={() => router.push('/analytics')} 
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10 text-[10px] uppercase tracking-widest"
                >
                  View Detailed Stats
                </button>
              </div>
              {/* <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 text-center">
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
              </div> */}

              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3 tracking-widest">Community Rules</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed italic">
                  "Kindness points are a measure of your commitment to community safety, not social rank."
                </p>
              </div>
            </div>
          </aside>

          {/* MIDDLE COLUMN: KINDNESS HUB */}
          <main className="w-full max-w-[650px] space-y-6">
            
            {/* HEADER SECTION WITH TOP-RIGHT SWITCHER */}
            <div className="flex items-start justify-between mb-2">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-white">Kindness Hub</h1>
                <p className="text-gray-500 text-sm">Every small action helps make the internet better.</p>
              </div>

              {/* TAB SWITCHER (TOP RIGHT) */}
              <div className="flex p-1 bg-[#121212]/80 backdrop-blur-md rounded-xl border border-white/5 shadow-xl">
                <button 
                  onClick={() => setActiveTab('missions')}
                  className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
                    activeTab === 'missions' 
                    ? 'bg-[#B620C4] text-white shadow-lg shadow-[#B620C4]/20' 
                    : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Missions
                </button>
                <button 
                  onClick={() => setActiveTab('leaderboard')}
                  className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
                    activeTab === 'leaderboard' 
                    ? 'bg-[#B620C4] text-white shadow-lg shadow-[#B620C4]/20' 
                    : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Leaderboard
                </button>
              </div>
            </div>

            {/* POINTS & STREAK SECTION */}
            <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-3xl p-6 relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Total Balance</span>
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-4xl font-black text-white">{kindnessData?.total_kp || 0}</h2>
                    <span className="text-lg font-bold text-white">KP</span>
                  </div>
                </div>

                <div className="flex-1 max-w-sm">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Weekly Streak</h3>
                    <span className="text-[10px] text-[#B620C4] font-bold">{kindnessData?.current_streak || 0} Days</span>
                  </div>
                  <div className="flex justify-between gap-1.5">
                    {days.map((checked, i) => {
                      const streak = kindnessData?.current_streak || 0;
                      const currentWeekStart = streak > 0 && streak % 7 === 0 
                        ? (Math.floor((streak - 1) / 7) * 7) 
                        : (Math.floor(streak / 7) * 7);
                      const dayDisplayNumber = currentWeekStart + i + 1;

                      return (
                        <div key={i} className={`h-8 flex-1 rounded-lg flex items-center justify-center border transition-all ${checked ? 'bg-[#B620C4] border-[#B620C4] text-white' : 'bg-white/5 border-white/10 text-gray-600'}`}>
                          {checked ? <CheckCircle2 size={12} /> : <span className="text-[9px] font-bold">{dayDisplayNumber}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* DYNAMIC DAILY CHECK-IN BUTTON */}
              <button 
                onClick={handleCheckIn}
                // disabled={isTodayDone}
                disabled={false}
                className={`w-full mt-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${
                  isTodayDone 
                  ? 'bg-purple-900/10 text-gray-500 cursor-not-allowed' 
                  : 'bg-[#B620C4] hover:bg-[#961ba3] text-white'
                }`}
              >
                {isTodayDone 
                  ? "Points Collected Today" 
                  : (kindnessData?.current_streak + 1) % 7 === 0 
                    ? "Claim 7-Day Bonus! (+10 KP)" 
                    : "Daily Check-In (+1 KP)"
                }
              </button>
            </section>

            {/* DYNAMIC CONTENT AREA */}
            <div className="transition-all duration-500 ease-in-out">
              {activeTab === 'missions' ? (
               /* --- MISSIONS VIEW --- */
              <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between px-2 mb-2">
                  <h3 className="text-[10px] font-black tracking-[0.2em] text-gray-500 uppercase">Daily Challenges</h3>
                  <span className="text-[10px] font-bold text-gray-600">Refreshes in 14h</span>
                </div>
                
                <div className="space-y-3">
                  {/* 1. The Like Streak */}
                  <MissionCard 
                    icon={<Heart size={18} className="text-pink-500"/>} 
                    title="Give 3 Likes to your Friend" 
                    desc="Spread some love! Like posts in your feed today to acknowledge others."
                    progress={getProgress('daily_likes')} 
                    total={getTarget('daily_likes')} 
                    reward={getReward('daily_likes')} 
                    link="/feeds"
                    isComplete={checkStatus('daily_likes', getTarget('daily_likes'))} 
                  />

                  {/* 2. The Support Squad */}
                  <MissionCard 
                    icon={<MessageCircle size={18} className="text-blue-400"/>} 
                    title="Leave 3 Positive Comments" 
                    desc="Deepen your connections. Leave supportive comments on your friends' posts."
                    progress={getProgress('daily_comments')} 
                    total={getTarget('daily_comments')} 
                    reward={getReward('daily_comments')} 
                    link="/feeds"
                    isComplete={checkStatus('daily_comments', getTarget('daily_comments'))} 
                  />

                  {/* 3. The Kindness Storyteller */}
                  <MissionCard 
                    icon={<PenTool size={18} className="text-purple-400"/>} 
                    title="Post 1 Kind Event" 
                    desc="Share a post about a kind event that happened in your life today."
                    progress={getProgress('daily_story')} 
                    total={getTarget('daily_story')} 
                    reward={getReward('daily_story')} 
                    link="/create-post"
                    isComplete={checkStatus('daily_story', getTarget('daily_story'))} 
                  />

                  {/* 4. The Daily Gratitude */}
                  <MissionCard 
                    icon={<Sparkles size={18} className="text-yellow-400"/>} 
                    title="Share 1 Kind Profile Status" 
                    desc="Update your 'Gratitude Status' to share a quick positive thought with everyone."
                    progress={getProgress('daily_status')} 
                    total={getTarget('daily_status')} 
                    reward={getReward('daily_status')} 
                    link="/profile"
                    isComplete={checkStatus('daily_status', getTarget('daily_status'))} 
                  />

                  {/* 5. The Kindness Spark (Super Like) */}
                  <MissionCard 
                    icon={<Zap size={18} className="text-teal-400"/>} 
                    title="Spark 3 Individual's Post" 
                    desc="Use your daily 'Super Like' on a post that truly moved you."
                    progress={getProgress('super_spark')} 
                    total={getTarget('super_spark')} 
                    reward={getReward('super_spark')} 
                    link="/feeds"
                    isComplete={checkStatus('super_spark', getTarget('super_spark'))} 
                  />
                </div>
              </section>
              ) : (
                <section className="space-y-4 animate-in fade-in duration-500">
                  {/* Header Section */}
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="text-[#B620C4]" size={18} />
                      <h3 className="text-[10px] font-black tracking-[0.2em] text-gray-500 uppercase">Friend Rankings</h3>
                    </div>
                    <span className="text-[10px] font-bold text-gray-600">Global Reset in 14h</span>
                  </div>

                  <div className="space-y-3">
                    {friendsLeaderboard.map((friend, index) => {
                      const isTop3 = index < 3;
                      
                      return (
                        <div 
                          key={friend.id} 
                          className={`relative group overflow-hidden rounded-2xl border transition-all duration-300 
                            ${friend.isMe 
                              ? 'bg-[#B620C4]/10 border-[#B620C4]/40 shadow-[0_0_20px_rgba(182,32,196,0.1)]' 
                              : 'bg-[#121212]/60 border-white/5 hover:border-white/10 hover:bg-[#121212]/80'}`}
                        >
                          {/* Accent Rank Line (Left side color bar) */}
                          <div className={`absolute left-0 top-0 bottom-0 w-[3px] 
                            ${index === 0 ? 'bg-yellow-500' : 
                              index === 1 ? 'bg-gray-400' : 
                              index === 2 ? 'bg-orange-600' : 'bg-transparent'}`} 
                          />

                          <div className="flex items-center justify-between p-4 pl-6">
                            <div className="flex items-center gap-5">
                              {/* Rank Number with subtle typography */}
                              <span className={`text-lg font-black italic w-6 ${
                                index === 0 ? 'text-yellow-500' : 
                                index === 1 ? 'text-gray-400' : 
                                index === 2 ? 'text-orange-600' : 'text-gray-700'
                              }`}>
                                {index + 1}
                              </span>

                              {/* Avatar & Info */}
                              <div className="flex items-center gap-4">
                                <div className="relative">
                                  <img 
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.tag}`} 
                                    className={`w-10 h-10 rounded-full bg-black/40 border ${
                                      friend.isMe ? 'border-[#B620C4]' : 'border-white/10'
                                    }`} 
                                    alt="" 
                                  />
                                  {friend.isMe && (
                                    <div className="absolute -top-1 -right-1 bg-[#B620C4] w-3 h-3 rounded-full border-2 border-[#050505]" />
                                  )}
                                </div>
                                
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className={`text-sm font-bold ${friend.isMe ? 'text-[#B620C4]' : 'text-white'}`}>
                                      {friend.name}
                                    </p>
                                    {friend.isMe && (
                                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#B620C4]/20 text-[#B620C4] font-black uppercase tracking-tighter">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-gray-500 font-medium lowercase">@{friend.tag}</p>
                                </div>
                              </div>
                            </div>

                            {/* Score Section with Data Look */}
                            <div className="flex flex-col items-end">
                              <div className="flex items-center gap-1.5">
                                <span className="text-lg font-black text-white tracking-tight">{friend.kp}</span>
                                <span className="text-[9px] font-black text-[#B620C4] uppercase">KP</span>
                              </div>
                              {isTop3 && (
                                <div className="flex items-center gap-1 opacity-60">
                                  <Sparkles size={10} className={index === 0 ? 'text-yellow-500' : 'text-gray-400'} />
                                  <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Top Tier</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer Info */}
                  <div className="text-center pt-4">
                    <p className="text-[9px] text-gray-700 uppercase font-black tracking-[0.2em]">
                      Keep interacting to climb the board
                    </p>
                  </div>
                </section>
              )}
            </div>

            {/* DAILY KINDNESS CHALLENGES */}
            {/* <section className="space-y-3">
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
            </section> */}
          </main>

          {/* <MissionCard 
                  icon={<RefreshCcw size={18} className="text-green-400"/>} 
                  title="Help someone rephrase a post" 
                  desc="Use the AI tool to help a peer communicate their feelings more kindly."
                  progress={1} total={1} reward="5" link="/tools/rephrase" isComplete
                /> */}

          {/* RIGHT COLUMN: ACTION SHOP & TIPS */}
          <aside className="hidden xl:block w-[300px] shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-[#121212]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Actions</h4>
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
  // Ensure percentage doesn't exceed 100%
  const percentage = Math.min((progress / total) * 100, 100);
  
  return (
    <div 
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        isComplete 
          ? 'bg-green-500/10 border-green-500/30' 
          : 'bg-[#121212]/80 border-gray-800'
      }`}
    >
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2.5 rounded-xl h-fit ${isComplete ? 'bg-green-500/20' : 'bg-white/5'}`}>
            {icon}
          </div>
          <h4 className={`text-base font-bold tracking-tight ${isComplete ? 'text-green-400' : 'text-white'}`}>
            {title}
          </h4>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          {/* --- UPDATED REWARD SECTION --- */}
          <span className={`text-sm font-black transition-colors ${isComplete ? 'text-green-500' : 'text-[#B620C4]'}`}>
            {isComplete ? (
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} strokeWidth={3} /> COMPLETED
              </span>
            ) : (
              `+${reward} KP`
            )}
          </span>
          {/* ------------------------------ */}

          <ChevronDown 
            size={18} 
            className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
      </div>
      
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-5 pb-6 space-y-5 border-t border-white/5 pt-5">
          
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#B620C4]">The Objective</p>
            <p className="text-sm text-gray-300 leading-relaxed font-medium">
              {desc}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Progress</span>
              <span className={`text-xs font-mono ${isComplete ? 'text-green-500' : 'text-white'}`}>
                {progress} / {total}
              </span>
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
             <div className="flex items-center justify-center gap-2 py-3 bg-green-500/10 rounded-xl text-green-500 text-[10px] font-black uppercase tracking-widest border border-green-500/20">
               <CheckCircle2 size={16} /> Mission Accomplished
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