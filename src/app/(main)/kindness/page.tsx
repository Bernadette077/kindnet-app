'use client'
import React, { useState, useEffect } from 'react';
import Navbar from "@/components/ui/(SocialApp)/Navbar";
import Link from 'next/link'; 
import { useRouter } from 'next/navigation';
import { createClient } from '../../../../utils/supabase/client'; 
import { 
  Heart, Sparkles, ShieldCheck, MessageCircle, RefreshCcw, 
  Info, CheckCircle2, ShieldAlert, ChevronDown,
  ArrowRight, Users, Zap, ExternalLink, PenTool, Trophy, X, FileText
} from 'lucide-react';

// Add these helper functions inside your ReimaginedKindnessPage component
const getIconForMission = (key: string) => {
  const icons: any = {
    daily_likes: <Heart size={18} className="text-pink-500" />,
    daily_comments: <MessageCircle size={18} className="text-blue-400" />,
    daily_story: <PenTool size={18} className="text-purple-400" />,
    daily_status: <Sparkles size={18} className="text-yellow-400" />,
    super_spark: <Zap size={18} className="text-teal-400" />
  };
  return icons[key] || <Info size={18} />;
};

const getDescForMission = (key: string) => {
  const descs: any = {
    daily_likes: "Spread some love! Like posts in your feed today to acknowledge others.",
    daily_comments: "Deepen your connections. Leave supportive comments on your friends' posts.",
    daily_story: "Share a post about a kind event that happened in your life today.",
    daily_status: "Update your 'Gratitude Status' to share a quick positive thought.",
    super_spark: "Use your daily 'Super Like' on a post that truly moved you."
  };
  return descs[key] || "Complete this daily challenge!";
};

const getLinkForMission = (key: string) => {
  const links: any = {
    daily_likes: "/feeds",
    daily_comments: "/feeds",
    daily_story: "/create-post",
    daily_status: "/profile",
    super_spark: "/feeds"
  };
  return links[key] || "/";
};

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
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [activeActionModal, setActiveActionModal] = useState<'spark' | 'shield' | null>(null);
  const [topSparkedPosts, setTopSparkedPosts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // ADD THIS DATA DICTIONARY:
  const actionInfo: any = {
    spark: {
      title: "KINDNESS SPARK",
      icon: <Sparkles size={18} className="text-[#B620C4]" />, // Matches title color
      purpose: "The goal of the Kindness Spark is to promote posts with elements of kindness or content that has simply made your day.",
      howItWorks: [
        "Find a post in the feed that deserves recognition.",
        "Click the Spark action to activate the 24-hour boost.",
        "The post is instantly highlighted with a glowing visual effect to signify that it is activated."
      ],
      benefits: [
        { role: "The Author", reward: "Earns 1 KP per new like (max 5 KP)." },
        { role: "The Sparker", reward: "Earns 1 KP when the post reaches 5 likes." },
        { role: "Commenters", reward: "Earns 1 KP per positive comment (max 2 KP)." }
      ],
      cost: 5,
      buttonText: "Activate Now",
      link: "/feeds"
    },
    shield: {
      title: "DIGITAL SHIELD",
      icon: <ShieldCheck size={18} className="text-[#B620C4]" />, // Matches title color
      purpose: "Deploy an active filter on a specific thread to proactively block harmful or toxic language.",
      howItWorks: [
        "Select a post that is receiving or is vulnerable to toxic comments.",
        "Activate the Digital Shield for that specific thread.",
        "An enhanced NLP moderation layer automatically hides toxicity for 24 hours."
      ],
      benefits: [
        { role: "The Author", reward: "Protected from viewing cyberbullying and toxic remarks on their content." },
        { role: "The Protector", reward: "Earns a large KP bonus for proactively maintaining a safe community space." },
        { role: "The Community", reward: "Enjoys a welcoming environment free from harmful disruptions." }
      ],
      cost: 20,
      buttonText: "Activate Now",
      link: "/feeds"
    }
  };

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

  useEffect(() => {
    const getInitialData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const userId = user.id;
      const today = new Date().toISOString().split('T')[0];

      // We combine EVERYTHING into one big fetch call
      const [
        profResponse, 
        kindResponse, 
        progressResponse, 
        leaderboardResponse, 
        defResponse,
        postsResponse, // <--- 1. NEW: Add this response variablehistoryResponse
        historyResponse
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('kindness').select('*').eq('id', userId).single(),
        supabase.from('mission_progress').select('*').eq('user_id', userId).eq('day_date', today),
        supabase.from('profiles').select(`
          id, first_name, last_name, account_tag, avatar_url,
          kindness!kindness_id_fkey (total_kp)
        `),
        supabase.from('mission_definition').select('*'),
        
        // 2. NEW: Fetch this user's posts and join the sparks table to count them
        supabase.from('posts').select(`post_id, caption, image_url, sparks(id)`).eq('author_id', userId),
        supabase.from('kp_transactions').select('*').eq('user_id', userId)
      ]);

      // 1. Handle Profile & Kindness Data (Your original features)
      if (profResponse.data) setProfile(profResponse.data);
      if (historyResponse.data) setTransactions(historyResponse.data);
      
      // 2. Handle Missions (New Dynamic Logic)
      const definitions = defResponse.data || [];
      const progress = progressResponse.data || [];
      
      const mergedMissions = definitions.map(def => {
        const existing = progress.find(p => p.mission_key === def.mission_key);
        return {
          mission_key: def.mission_key,
          title: def.mission_key.replace('_', ' ').toUpperCase(), 
          current_progress: existing ? existing.current_progress : 0,
          target_goal: def.target_goal,
          reward_amount: def.reward_amount,
          is_rewarded: existing ? existing.is_rewarded : false
        };
      });
      setDailyMissions(mergedMissions);

      // 3. Handle Leaderboard (Your original logic)
      if (leaderboardResponse.data) {
        const formattedLeaderboard = leaderboardResponse.data.map((person: any) => {
          let points = 0;
          if (person.kindness) {
            if (Array.isArray(person.kindness) && person.kindness.length > 0) points = person.kindness[0].total_kp;
            else if (!Array.isArray(person.kindness)) points = person.kindness.total_kp || 0;
          }
          return {
            id: person.id,
            name: `${person.first_name || ''} ${person.last_name || ''}`.trim() || 'Anonymous',
            tag: person.account_tag || 'user',
            kp: points,
            avatar: person.avatar_url,
            isMe: person.id === userId
          };
        });
        setLeaderboard(formattedLeaderboard.sort((a, b) => (b.kp || 0) - (a.kp || 0)).slice(0, 10));
      }

      // 4. Handle Kindness/Streak Data (Your original logic)
      if (kindResponse.data) {
        setKindnessData(kindResponse.data);
        updateVisualBoxes(kindResponse.data.current_streak || 0);
      } else {
        const { data: newKData } = await supabase
          .from('kindness')
          .insert([{ id: userId, total_kp: 0, current_streak: 0 }])
          .select().single();
        if (newKData) setKindnessData(newKData);
      }

      // ---------------------------------------------------------
      // 5. Handle Top Sparked Posts (NEW LOGIC ADDED HERE)
      // ---------------------------------------------------------
      if (postsResponse.data) {
        const processedPosts = postsResponse.data
          .map((post: any) => {
            // Safely count how many sparks are attached to this post
            const sparkCount = post.sparks ? post.sparks.length : 0;
            
            // Use 'caption' instead of 'content' based on your DB Schema
            const snippet = post.caption 
              ? (post.caption.length > 35 ? post.caption.substring(0, 35) + "..." : post.caption)
              : "View sparked post...";

            return {
              id: post.post_id, // Use 'post_id' instead of 'id'
              title: snippet,
              image_url: post.image_url,
              count: sparkCount
            };
          })
          .filter((post: any) => post.count > 0) // Only show posts with at least 1 spark
          .sort((a: any, b: any) => b.count - a.count) // Sort highest to lowest
          .slice(0, 3); // Take only the Top 3

        setTopSparkedPosts(processedPosts);
      }

      // Ensure all data states are fully set before dropping the loading screen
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

  const calculateTotalByType = (type: string) => 
  transactions
    .filter(t => t.transaction_type === type)
    .reduce((sum, t) => sum + t.amount, 0);
  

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
          
          {/* LEFT COLUMN: IMPACT METRICS */}
          <aside className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24 space-y-4">

              {/* MISSIONS PROGRESS CARD (LEFT SIDE) */}
              <div className="bg-[#1a1a1a]/80 backdrop-blur-md rounded-2xl border border-gray-600 p-6 shadow-2xl space-y-6">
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

                {/* <button 
                  onClick={() => setIsHistoryModalOpen(true)} // Changed from router.push
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10 text-[10px] uppercase tracking-widest"
                >
                  View Detailed Stats
                </button> */}
              </div>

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
                    <MissionCard
                      icon={<Heart size={18} className="text-pink-500" />}
                      title="Like 3 different Friend's Posts"
                      desc="Spread some love! Like posts in your feed today to acknowledge others."
                      progress={getProgress('daily_likes')}
                      total={getTarget('daily_likes')}
                      reward={getReward('daily_likes')}
                      link="/feeds"
                      isComplete={checkStatus('daily_likes', getTarget('daily_likes'))}
                    />

                    <MissionCard
                      icon={<MessageCircle size={18} className="text-blue-400" />}
                      title="Write 3 Positive Comments"
                      desc="Deepen your connections. Leave supportive comments on your friends' posts."
                      progress={getProgress('daily_comments')}
                      total={getTarget('daily_comments')}
                      reward={getReward('daily_comments')}
                      link="/feeds"
                      isComplete={checkStatus('daily_comments', getTarget('daily_comments'))}
                    />

                    <MissionCard
                      icon={<PenTool size={18} className="text-purple-400" />}
                      title="Write 1 Kind Post"
                      desc="Share a post about a kind event that happened in your life today."
                      progress={getProgress('daily_story')}
                      total={getTarget('daily_story')}
                      reward={getReward('daily_story')}
                      link="/create-post"
                      isComplete={checkStatus('daily_story', getTarget('daily_story'))}
                    />

                    <MissionCard
                      icon={<Sparkles size={18} className="text-yellow-400" />}
                      title="Share 1 Kind Profile Status"
                      desc="Update your 'Gratitude Status' to share a quick positive thought with everyone."
                      progress={getProgress('daily_status')}
                      total={getTarget('daily_status')}
                      reward={getReward('daily_status')}
                      link="/profile"
                      isComplete={checkStatus('daily_status', getTarget('daily_status'))}
                    />

                    <MissionCard
                      icon={<Zap size={18} className="text-teal-400" />}
                      title="Spark a Friend's Post"
                      desc="Spark a post that shared a kind act or truly touched your day."
                      progress={getProgress('super_spark')}
                      total={getTarget('super_spark')}
                      reward={getReward('super_spark')}
                      link="/feeds"
                      isComplete={checkStatus('super_spark', getTarget('super_spark'))}
                    />
                  </div>
                </section>
              ) : (
                /* --- LEADERBOARD VIEW --- */
                <section className="space-y-4 animate-in fade-in duration-500">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="text-[#B620C4]" size={18} />
                      <h3 className="text-[10px] font-black tracking-[0.2em] text-gray-500 uppercase">Global Rankings</h3>
                    </div>
                    <span className="text-[10px] font-bold text-gray-600">Global Reset in 14h</span>
                  </div>

                  <div className="space-y-3">
                    {leaderboard.map((user, index) => {
                      const isTop3 = index < 3;
                      // Define colors for Top 3 ranks
                      const rankColor = 
                        index === 0 ? 'text-yellow-500' : 
                        index === 1 ? 'text-gray-400' : 
                        index === 2 ? 'text-orange-600' : 'text-gray-700';
                    {/* Use the new 'leaderboard' state instead of 'friendsLeaderboard' */}
                    {/* {leaderboard.map((user, index) => {
                      const isTop3 = index < 3; */}

                      return (
                        <div
                      key={user.id}
                      className={`relative group overflow-hidden rounded-2xl border transition-all duration-300 
                        /* THE LIFT EFFECT */
                        hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)]
                        ${user.isMe
                          ? 'bg-[#B620C4]/10 border-[#B620C4]/40 shadow-[0_0_20px_rgba(182,32,196,0.1)]'
                          : 'bg-[#121212]/60 border-white/5 hover:border-white/20 hover:bg-[#121212]/80'}`}
                    >
                      {/* Rank Accent Line */}
                      <div className={`absolute left-0 top-0 bottom-0 w-[3px] 
                        ${index === 0 ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' :
                          index === 1 ? 'bg-gray-400' :
                            index === 2 ? 'bg-orange-600' : 'bg-transparent'}`}
                      />

                          <div className="flex items-center justify-between p-4 pl-6">
                            <div className="flex items-center gap-5">
                              <span className={`text-lg font-black italic w-6 ${index === 0 ? 'text-yellow-500' :
                                  index === 1 ? 'text-gray-400' :
                                    index === 2 ? 'text-orange-600' : 'text-gray-700'
                                }`}>
                                {index + 1}
                              </span>
                              
                              {/* Avatar & Info */}
                              <div className="flex items-center gap-4">
                                <div className="relative">
                                  <img
                                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.tag}`}
                                    className={`w-10 h-10 rounded-full bg-black/40 border object-cover transition-transform duration-500 group-hover:scale-105 ${
                                      user.isMe ? 'border-[#B620C4]' : 'border-white/10'
                                    }`}
                                    alt=""
                                  />
                                  {user.isMe && (
                                    <div className="absolute -top-0.5 -right-0.5 bg-[#B620C4] w-3 h-3 rounded-full border-2 border-[#121212] z-10" />
                                  )}
                                </div>

                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className={`text-sm font-bold ${user.isMe ? 'text-[#B620C4]' : 'text-white'}`}>
                                      {user.name}
                                    </p>
                                    {/* Find the 'YOU' badge code in your map */}
                                    {user.isMe && (
                                      <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-[#B620C4] text-white font-black uppercase tracking-tighter ml-1 shadow-sm">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-gray-500 font-medium lowercase">@{user.tag}</p>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-lg font-black tracking-tight ${index === 0 ? 'text-yellow-600' : 'text-white'}`}>
                              {user.kp}
                            </span>
                            <span className="text-[9px] font-black text-[#B620C4] uppercase">KP</span>
                          </div>
                          {isTop3 && (
                            <div className="flex items-center gap-1 opacity-60">
                              <Sparkles size={10} className={index === 0 ? 'text-yellow-500' : 'text-[#B620C4]'} />
                              <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">
                                {index === 0 ? 'Legendary' : 'Elite Tier'}
                              </span>
                            </div>
                          )}
                        </div>

                            {/* <div className="flex flex-col items-end">
                              <div className="flex items-center gap-1.5">
                                <span className="text-lg font-black text-white tracking-tight">{user.kp}</span>
                                <span className="text-[9px] font-black text-[#B620C4] uppercase">KP</span>
                              </div>
                              {isTop3 && (
                                <div className="flex items-center gap-1 opacity-60">
                                  <Sparkles size={10} className={index === 0 ? 'text-yellow-500' : 'text-gray-400'} />
                                  <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Top Tier</span>
                                </div>
                              )}
                            </div> */}
                          </div>
                        </div>
                      );
                    })}
                  </div>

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
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Action Guide</h4>
                <div className="space-y-4">
                  <DetailBox 
                    icon={<Sparkles size={18} className="text-teal-400" />}
                    title="Kindness Spark" 
                    cost="5"
                    desc="Highlight someone's post to show they are appreciated."
                    onClick={() => setActiveActionModal('spark')} // <-- Added onClick
                  />
                  <DetailBox 
                    icon={<ShieldCheck size={18} className="text-[#B620C4]" />}
                    title="Digital Shield" 
                    cost="20"
                    desc="Block toxic language on a thread for 24 hours."
                    onClick={() => setActiveActionModal('shield')} // <-- Added onClick
                  />
                </div>
              </div>
{/* 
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
              </div> */}

              {/* TOP SPARKED POSTS DYNAMIC LIST */}
              <section className="bg-[#121212]/80 backdrop-blur-md border border-gray-800 rounded-2xl p-5 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-white">
                    Top Sparked Posts
                  </h3>
                  {topSparkedPosts.length > 0 && (
                    <button 
                      className="text-[9px] font-black uppercase tracking-widest text-[#B620C4] hover:text-white transition-colors"
                    >
                      View All
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {topSparkedPosts.length > 0 ? (
                    topSparkedPosts.map((post: any, index: number) => {
                      const rankColor = 
                        index === 0 ? 'bg-yellow-500 text-black' : 
                        index === 1 ? 'bg-gray-300 text-black' : 
                        'bg-orange-700 text-white';

                      return (
                        <button 
                          key={post.id || index} 
                          onClick={() => router.push(`/post/${post.id}`)} 
                          className="relative w-full text-left p-1.5 bg-white/5 rounded-xl border border-white/5 hover:border-[#B620C4]/40 hover:bg-[#B620C4]/5 transition-all group flex justify-between items-center gap-3"
                        >
                          <div className={`absolute -left-1.5 -top-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black z-10 shadow-md ${rankColor}`}>
                            {index + 1}
                          </div>

                          <div className="w-10 h-10 rounded-lg bg-zinc-800/50 shrink-0 overflow-hidden border border-white/10 flex items-center justify-center relative">
                            {post.image_url ? (
                              <img src={post.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            ) : (
                              <FileText size={14} className="text-gray-500" />
                            )}
                          </div>

                          <div className="flex flex-col overflow-hidden flex-1">
                            <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">
                              Your Post
                            </span>
                            <span className="text-xs text-gray-300 truncate pr-2 font-medium group-hover:text-white transition-colors">
                              {post.title || "Untitled Post"}
                            </span>
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5 pr-2">
                            <span className="text-xs font-black text-[#B620C4]">
                              {post.count}
                            </span>
                            <Zap size={12} className="text-[#B620C4] opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all fill-[#B620C4]/20" />
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-6 flex flex-col items-center justify-center text-center gap-3">
                      <div className="p-3 bg-white/5 rounded-full">
                        <Sparkles size={16} className="text-gray-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-400 mb-1">No Sparks Yet</p>
                        <p className="text-[10px] text-gray-600 leading-relaxed">Share kindness with the community to earn your first spark!</p>
                      </div>
                      {/* <button 
                        onClick={() => router.push('/create-post')}
                        className="mt-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] font-black uppercase tracking-widest text-white transition-colors border border-white/10"
                      >
                        Create Post
                      </button> */}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </aside>
        </div>
      </div>
      {/* --- ACTION INFORMATION MODAL --- */}
      {activeActionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-in fade-in duration-300">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            onClick={() => setActiveActionModal(null)}
          />
          
          {/* Modal Content - Wider (max-w-2xl) for horizontal flow */}
          <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 p-8">
            
            {/* Sleek Inline Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {actionInfo[activeActionModal].icon}
                <h2 className="text-base font-black text-white tracking-widest uppercase">
                  {actionInfo[activeActionModal].title}
                </h2>
              </div>
              <button 
                onClick={() => setActiveActionModal(null)}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 mb-8">
                {/* 1. Purpose */}
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">1. The Purpose</h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {actionInfo[activeActionModal].purpose}
                  </p>
                </div>

                {/* 2. How it Works */}
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">2. How it Works</h3>
                  <ol className="list-decimal list-inside text-sm text-gray-300 space-y-1.5 marker:text-[#B620C4] marker:font-bold">
                    {actionInfo[activeActionModal].howItWorks.map((step: string, i: number) => (
                      <li key={i} className="leading-relaxed pl-2">{step}</li>
                    ))}
                  </ol>
                </div>

                {/* 3. Benefits (3-Column Grid) */}
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-3">3. Community Benefits</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {actionInfo[activeActionModal].benefits.map((benefit: any, i: number) => (
                      <div key={i} className="p-4 bg-[#121212] border border-white/5 rounded-xl hover:border-[#B620C4]/30 transition-colors h-full">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#B620C4] block mb-1.5">
                          {benefit.role}
                        </span>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {benefit.reward}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
            </div>

            

            {/* Footer: Cost & Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
                {/* Cost Indicator */}
                <div className="flex items-center gap-2 bg-[#B620C4]/10 px-4 py-2 rounded-xl border border-[#B620C4]/20">
                    <Zap size={14} className="text-[#B620C4]" />
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Activation Cost:</span>
                    <span className="text-sm font-black text-[#B620C4]">{actionInfo[activeActionModal].cost} KP</span>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button 
                    onClick={() => setActiveActionModal(null)}
                    className="flex-1 sm:flex-none px-6 py-3 bg-[#121212] hover:bg-white/5 text-white rounded-xl text-xs font-bold transition-all border border-white/5"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      setActiveActionModal(null);
                      router.push(actionInfo[activeActionModal].link);
                    }}
                    className="flex-1 sm:flex-none px-6 py-3 bg-[#B620C4] hover:bg-[#961ba3] text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#B620C4]/20"
                  >
                    {actionInfo[activeActionModal].buttonText} <ArrowRight size={14} />
                  </button>
                </div>
            </div>

          </div>
        </div>
      )}
      {/* TRANSACTION HISTORY MODAL */}
{isHistoryModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsHistoryModalOpen(false)} />
    <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm font-black uppercase tracking-widest text-white">Transaction History</h2>
        <X size={20} className="text-gray-500 hover:text-white cursor-pointer" onClick={() => setIsHistoryModalOpen(false)} />
      </div>

      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {transactions.length > 0 ? transactions.map((t) => (
          <div key={t.id} className="p-4 bg-black/40 rounded-2xl border border-white/5 flex justify-between items-center">
            <div>
              <p className="text-sm font-bold text-gray-200">{t.description}</p>
              <p className="text-[10px] font-bold text-gray-600 uppercase mt-1">{new Date(t.created_at).toLocaleDateString()}</p>
            </div>
            <div className={`text-lg font-black ${t.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
              {t.amount > 0 ? `+${t.amount}` : t.amount} KP
            </div>
          </div>
        )) : <p className="text-center text-gray-600 py-10">No transactions found.</p>}
      </div>
    </div>
  </div>
)}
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

function DetailBox({ icon, title, cost, desc, onClick }: any) {
  return (
    <div className="group cursor-pointer" onClick={onClick}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="font-bold text-[11px] uppercase tracking-tight group-hover:text-[#B620C4] transition-colors">{title}</h4>
        </div>
        <span className="text-[10px] font-black text-[#B620C4] bg-[#B620C4]/10 px-2 py-0.5 rounded-full">{cost} KP</span>
      </div>
      <p className="text-[10px] text-gray-500 leading-snug group-hover:text-gray-400 transition-colors">{desc}</p>
      <div className="mt-3 flex items-center gap-1 text-[9px] font-black uppercase text-gray-600 group-hover:text-white transition-all">
        Learn More <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
      </div>
      <div className="h-[1px] w-full bg-white/5 mt-4 group-last:hidden" />
    </div>
  );
}